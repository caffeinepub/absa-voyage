import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { TravelOffer, Booking, UserProfile, BookingStatus, Variant_audio_video_image, StripeSessionStatus } from '../backend';

// User Profile Queries
export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

// Admin Check
export function useIsAdmin() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<boolean>({
    queryKey: ['isAdmin'],
    queryFn: async () => {
      if (!actor) return false;
      try {
        return await actor.isCallerAdmin();
      } catch {
        return false;
      }
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });
}

// Published Offers (Customer)
export function useGetAllPublishedOffers() {
  const { actor, isFetching } = useActor();

  return useQuery<TravelOffer[]>({
    queryKey: ['publishedOffers'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllPublishedOffers();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetOffer(offerId: string | undefined) {
  const { actor, isFetching } = useActor();

  return useQuery<TravelOffer | null>({
    queryKey: ['offer', offerId],
    queryFn: async () => {
      if (!actor || !offerId) return null;
      return actor.getOffer(BigInt(offerId));
    },
    enabled: !!actor && !isFetching && !!offerId,
  });
}

// Admin Offers
export function useGetAllOffers() {
  const { actor, isFetching } = useActor();

  return useQuery<TravelOffer[]>({
    queryKey: ['allOffers'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllOffers();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateOffer() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ title, description }: { title: string; description: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createOffer(title, description);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allOffers'] });
    },
  });
}

export function useUpdateOffer() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, title, description }: { id: bigint; title: string; description: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateOffer(id, title, description);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allOffers'] });
      queryClient.invalidateQueries({ queryKey: ['offer'] });
    },
  });
}

export function useDeleteOffer() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deleteOffer(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allOffers'] });
    },
  });
}

export function usePublishOffer() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error('Actor not available');
      return actor.publishOffer(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allOffers'] });
      queryClient.invalidateQueries({ queryKey: ['publishedOffers'] });
    },
  });
}

export function useUnpublishOffer() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error('Actor not available');
      return actor.unpublishOffer(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allOffers'] });
      queryClient.invalidateQueries({ queryKey: ['publishedOffers'] });
    },
  });
}

// Packages
export function useAddPackage() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ offerId, name, price, description, details }: { 
      offerId: bigint; 
      name: string; 
      price: bigint; 
      description: string; 
      details: string;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addPackage(offerId, name, price, description, details);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allOffers'] });
      queryClient.invalidateQueries({ queryKey: ['offer'] });
    },
  });
}

// Multimedia
export function useAddMultimediaEntry() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ 
      offerId, 
      title, 
      url, 
      mediaType 
    }: { 
      offerId: bigint; 
      title: string; 
      url: string; 
      mediaType: Variant_audio_video_image;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addMultimediaEntry(offerId, title, url, mediaType);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allOffers'] });
      queryClient.invalidateQueries({ queryKey: ['offer'] });
    },
  });
}

// Bookings
export function useCreateBooking() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ offerId, packageId }: { offerId: bigint; packageId: bigint }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createBooking(offerId, packageId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customerBookings'] });
    },
  });
}

export function useGetCustomerBookings() {
  const { actor, isFetching } = useActor();

  return useQuery<Booking[]>({
    queryKey: ['customerBookings'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getCustomerBookings();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetBooking(bookingId: string | undefined) {
  const { actor, isFetching } = useActor();

  return useQuery<Booking | null>({
    queryKey: ['booking', bookingId],
    queryFn: async () => {
      if (!actor || !bookingId) return null;
      return actor.getBooking(BigInt(bookingId));
    },
    enabled: !!actor && !isFetching && !!bookingId,
  });
}

// Stripe
export function useIsStripeConfigured() {
  const { actor, isFetching } = useActor();

  return useQuery<boolean>({
    queryKey: ['stripeConfigured'],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isStripeConfigured();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSetStripeConfiguration() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ secretKey, allowedCountries }: { secretKey: string; allowedCountries: string[] }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.setStripeConfiguration({ secretKey, allowedCountries });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stripeConfigured'] });
    },
  });
}

export function useGetStripeSessionStatus() {
  const { actor } = useActor();

  return useMutation({
    mutationFn: async (sessionId: string): Promise<StripeSessionStatus> => {
      if (!actor) throw new Error('Actor not available');
      return actor.getStripeSessionStatus(sessionId);
    },
  });
}
