import Map "mo:core/Map";
import Array "mo:core/Array";
import Iter "mo:core/Iter";
import Time "mo:core/Time";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";

import Stripe "stripe/stripe";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";
import OutCall "http-outcalls/outcall";

actor {
  // Authorization
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // User Profile Management
  public type UserProfile = {
    name : Text;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Stripe Configuration
  var stripeConfig : ?Stripe.StripeConfiguration = null;

  public query func isStripeConfigured() : async Bool {
    stripeConfig != null;
  };

  public shared ({ caller }) func setStripeConfiguration(config : Stripe.StripeConfiguration) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can configure Stripe");
    };
    stripeConfig := ?config;
  };

  func getStripeConfig() : Stripe.StripeConfiguration {
    switch (stripeConfig) {
      case (null) { Runtime.trap("Stripe must be configured first") };
      case (?config) { config };
    };
  };

  // Travel Offer Types
  public type MultimediaEntry = {
    id : Nat;
    title : Text;
    url : Text;
    mediaType : { #image; #video; #audio };
  };

  public type TravelPackage = {
    id : Nat;
    name : Text;
    price : Nat;
    description : Text;
    details : Text;
  };

  public type TravelOffer = {
    id : Nat;
    title : Text;
    description : Text;
    published : Bool;
    packages : [TravelPackage];
    multimedia : [MultimediaEntry];
  };

  var nextOfferId = 1;
  var nextPackageId = 1;
  var nextMultimediaId = 1;

  let offers = Map.empty<Nat, TravelOffer>();

  // Offer Management
  public shared ({ caller }) func createOffer(title : Text, description : Text) : async Nat {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can create offers");
    };

    let offerId = nextOfferId;
    let offer : TravelOffer = {
      id = offerId;
      title;
      description;
      published = false;
      packages = [];
      multimedia = [];
    };

    offers.add(offerId, offer);
    nextOfferId += 1;
    offerId;
  };

  public shared ({ caller }) func deleteOffer(id : Nat) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can delete offers");
    };
    if (not offers.containsKey(id)) {
      Runtime.trap("Offer does not exist");
    };
    offers.remove(id);
  };

  public shared ({ caller }) func updateOffer(id : Nat, title : Text, description : Text) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can update offers");
    };

    let offer = switch (offers.get(id)) {
      case (null) { Runtime.trap("Offer does not exist") };
      case (?offer) { offer };
    };

    let updatedOffer : TravelOffer = {
      id;
      title;
      description;
      published = offer.published;
      packages = offer.packages;
      multimedia = offer.multimedia;
    };

    offers.add(id, updatedOffer);
  };

  public shared ({ caller }) func publishOffer(id : Nat) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can publish offers");
    };

    let offer = switch (offers.get(id)) {
      case (null) { Runtime.trap("Offer does not exist") };
      case (?offer) { offer };
    };

    let publishedOffer : TravelOffer = {
      id = offer.id;
      title = offer.title;
      description = offer.description;
      published = true;
      packages = offer.packages;
      multimedia = offer.multimedia;
    };

    offers.add(id, publishedOffer);
  };

  public shared ({ caller }) func unpublishOffer(id : Nat) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can unpublish offers");
    };

    let offer = switch (offers.get(id)) {
      case (null) { Runtime.trap("Offer does not exist") };
      case (?offer) { offer };
    };

    let unpublishedOffer : TravelOffer = {
      id = offer.id;
      title = offer.title;
      description = offer.description;
      published = false;
      packages = offer.packages;
      multimedia = offer.multimedia;
    };

    offers.add(id, unpublishedOffer);
  };

  // Package Management
  public shared ({ caller }) func addPackage(offerId : Nat, name : Text, price : Nat, description : Text, details : Text) : async Nat {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can add packages");
    };

    let offer = switch (offers.get(offerId)) {
      case (null) { Runtime.trap("Offer does not exist") };
      case (?offer) { offer };
    };

    let packageId = nextPackageId;
    let package : TravelPackage = {
      id = packageId;
      name;
      price;
      description;
      details;
    };

    let updatedPackages = offer.packages.concat([package]);
    let updatedOffer : TravelOffer = {
      id = offer.id;
      title = offer.title;
      description = offer.description;
      published = offer.published;
      packages = updatedPackages;
      multimedia = offer.multimedia;
    };

    offers.add(offerId, updatedOffer);
    nextPackageId += 1;
    packageId;
  };

  // Multimedia Entry Management
  public shared ({ caller }) func addMultimediaEntry(offerId : Nat, title : Text, url : Text, mediaType : { #image; #video; #audio }) : async Nat {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can add multimedia");
    };

    let offer = switch (offers.get(offerId)) {
      case (null) { Runtime.trap("Offer does not exist") };
      case (?offer) { offer };
    };

    let entryId = nextMultimediaId;
    let entry : MultimediaEntry = {
      id = entryId;
      title;
      url;
      mediaType;
    };

    let updatedMultimedia = offer.multimedia.concat([entry]);
    let updatedOffer : TravelOffer = {
      id = offer.id;
      title = offer.title;
      description = offer.description;
      published = offer.published;
      packages = offer.packages;
      multimedia = updatedMultimedia;
    };

    offers.add(offerId, updatedOffer);
    nextMultimediaId += 1;
    entryId;
  };

  // For Customers - Public access to published offers
  public query func getAllPublishedOffers() : async [TravelOffer] {
    offers.values().toArray().filter(func(offer) { offer.published });
  };

  public query ({ caller }) func getOffer(id : Nat) : async ?TravelOffer {
    let offer = offers.get(id);
    switch (offer) {
      case (null) { null };
      case (?o) {
        // Guests and users can only see published offers
        // Admins can see all offers
        if (o.published or AccessControl.isAdmin(accessControlState, caller)) {
          ?o;
        } else {
          null;
        };
      };
    };
  };

  // Admin function to get all offers (published and unpublished)
  public query ({ caller }) func getAllOffers() : async [TravelOffer] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can view all offers");
    };
    offers.values().toArray();
  };

  // Booking System
  public type BookingStatus = {
    #pending;
    #paid;
    #cancelled;
  };

  public type Booking = {
    id : Nat;
    customer : Principal;
    offerId : Nat;
    packageId : Nat;
    status : BookingStatus;
    timestamp : Int;
  };

  let bookings = Map.empty<Nat, Booking>();
  var nextBookingId = 1;

  // Customer Bookings
  public shared ({ caller }) func createBooking(offerId : Nat, packageId : Nat) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can create bookings");
    };

    // Verify offer exists and is published
    let offer = switch (offers.get(offerId)) {
      case (null) { Runtime.trap("Offer does not exist") };
      case (?o) {
        if (not o.published) {
          Runtime.trap("Cannot book unpublished offer");
        };
        o;
      };
    };

    // Verify package exists in offer
    let packageExists = offer.packages.find(func(p) { p.id == packageId });
    if (packageExists == null) {
      Runtime.trap("Package does not exist in this offer");
    };

    let bookingId = nextBookingId;
    let booking : Booking = {
      id = bookingId;
      customer = caller;
      offerId;
      packageId;
      status = #pending;
      timestamp = Time.now();
    };

    bookings.add(bookingId, booking);
    nextBookingId += 1;
    bookingId;
  };

  public query ({ caller }) func getCustomerBookings() : async [Booking] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view bookings");
    };
    bookings.values().toArray().filter(func(b) { b.customer == caller });
  };

  public query ({ caller }) func getBooking(bookingId : Nat) : async ?Booking {
    let booking = bookings.get(bookingId);
    switch (booking) {
      case (null) { null };
      case (?b) {
        // Users can only see their own bookings, admins can see all
        if (b.customer == caller or AccessControl.isAdmin(accessControlState, caller)) {
          ?b;
        } else {
          null;
        };
      };
    };
  };

  // Admin function to view all bookings
  public query ({ caller }) func getAllBookings() : async [Booking] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can view all bookings");
    };
    bookings.values().toArray();
  };

  public shared ({ caller }) func updateBookingStatus(bookingId : Nat, status : BookingStatus) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can update booking status");
    };

    let booking = switch (bookings.get(bookingId)) {
      case (null) { Runtime.trap("Booking does not exist") };
      case (?b) { b };
    };

    let updatedBooking : Booking = {
      id = booking.id;
      customer = booking.customer;
      offerId = booking.offerId;
      packageId = booking.packageId;
      status;
      timestamp = booking.timestamp;
    };

    bookings.add(bookingId, updatedBooking);
  };

  // Stripe Payment Integration
  public query func transform(input : OutCall.TransformationInput) : async OutCall.TransformationOutput {
    OutCall.transform(input);
  };

  public shared ({ caller }) func createCheckoutSession(items : [Stripe.ShoppingItem], successUrl : Text, cancelUrl : Text) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can create checkout sessions");
    };
    await Stripe.createCheckoutSession(getStripeConfig(), caller, items, successUrl, cancelUrl, transform);
  };

  public shared ({ caller }) func getStripeSessionStatus(sessionId : Text) : async Stripe.StripeSessionStatus {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can check session status");
    };
    await Stripe.getSessionStatus(getStripeConfig(), sessionId, transform);
  };
};
