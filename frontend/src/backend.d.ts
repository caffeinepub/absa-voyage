import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface TravelPackage {
    id: bigint;
    name: string;
    description: string;
    details: string;
    price: bigint;
}
export interface TransformationOutput {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface MultimediaEntry {
    id: bigint;
    url: string;
    title: string;
    mediaType: Variant_audio_video_image;
}
export interface http_header {
    value: string;
    name: string;
}
export interface http_request_result {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface ShoppingItem {
    productName: string;
    currency: string;
    quantity: bigint;
    priceInCents: bigint;
    productDescription: string;
}
export interface TravelOffer {
    id: bigint;
    title: string;
    packages: Array<TravelPackage>;
    multimedia: Array<MultimediaEntry>;
    published: boolean;
    description: string;
}
export interface TransformationInput {
    context: Uint8Array;
    response: http_request_result;
}
export interface Booking {
    id: bigint;
    status: BookingStatus;
    customer: Principal;
    timestamp: bigint;
    offerId: bigint;
    packageId: bigint;
}
export type StripeSessionStatus = {
    __kind__: "completed";
    completed: {
        userPrincipal?: string;
        response: string;
    };
} | {
    __kind__: "failed";
    failed: {
        error: string;
    };
};
export interface StripeConfiguration {
    allowedCountries: Array<string>;
    secretKey: string;
}
export interface UserProfile {
    name: string;
}
export enum BookingStatus {
    cancelled = "cancelled",
    pending = "pending",
    paid = "paid"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export enum Variant_audio_video_image {
    audio = "audio",
    video = "video",
    image = "image"
}
export interface backendInterface {
    addMultimediaEntry(offerId: bigint, title: string, url: string, mediaType: Variant_audio_video_image): Promise<bigint>;
    addPackage(offerId: bigint, name: string, price: bigint, description: string, details: string): Promise<bigint>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createBooking(offerId: bigint, packageId: bigint): Promise<bigint>;
    createCheckoutSession(items: Array<ShoppingItem>, successUrl: string, cancelUrl: string): Promise<string>;
    createOffer(title: string, description: string): Promise<bigint>;
    deleteOffer(id: bigint): Promise<void>;
    getAllBookings(): Promise<Array<Booking>>;
    getAllOffers(): Promise<Array<TravelOffer>>;
    getAllPublishedOffers(): Promise<Array<TravelOffer>>;
    getBooking(bookingId: bigint): Promise<Booking | null>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCustomerBookings(): Promise<Array<Booking>>;
    getOffer(id: bigint): Promise<TravelOffer | null>;
    getStripeSessionStatus(sessionId: string): Promise<StripeSessionStatus>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    isStripeConfigured(): Promise<boolean>;
    publishOffer(id: bigint): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    setStripeConfiguration(config: StripeConfiguration): Promise<void>;
    transform(input: TransformationInput): Promise<TransformationOutput>;
    unpublishOffer(id: bigint): Promise<void>;
    updateBookingStatus(bookingId: bigint, status: BookingStatus): Promise<void>;
    updateOffer(id: bigint, title: string, description: string): Promise<void>;
}
