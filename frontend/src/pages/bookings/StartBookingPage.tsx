import { useNavigate, useSearch } from '@tanstack/react-router';
import { useGetOffer, useCreateBooking } from '../../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Loader2, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import PayWithStripeButton from '../../components/payments/PayWithStripeButton';

export default function StartBookingPage() {
  const navigate = useNavigate();
  const search = useSearch({ from: '/booking/start' }) as { offerId?: string; packageId?: string };
  const { offerId, packageId } = search;
  
  const { data: offer, isLoading } = useGetOffer(offerId);
  const createBooking = useCreateBooking();
  const [bookingCreated, setBookingCreated] = useState(false);
  const [bookingId, setBookingId] = useState<bigint | null>(null);

  const selectedPackage = offer?.packages.find(p => p.id.toString() === packageId);

  const handleCreateBooking = async () => {
    if (!offerId || !packageId) return;

    try {
      const id = await createBooking.mutateAsync({
        offerId: BigInt(offerId),
        packageId: BigInt(packageId),
      });
      setBookingId(id);
      setBookingCreated(true);
      toast.success('Booking created successfully');
    } catch (error) {
      toast.error('Failed to create booking');
      console.error(error);
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-16 flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!offer || !selectedPackage) {
    return (
      <div className="container mx-auto px-4 py-16">
        <Card>
          <CardContent className="py-16 text-center">
            <p className="text-muted-foreground mb-4">Invalid booking details</p>
            <Button onClick={() => navigate({ to: '/offers' })} variant="outline">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Offers
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <Button 
        onClick={() => navigate({ to: '/offers/$offerId', params: { offerId: offerId! } })} 
        variant="ghost" 
        className="mb-6 gap-2"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Offer
      </Button>

      <Card>
        <CardHeader>
          <CardTitle>Booking Summary</CardTitle>
          <CardDescription>Review your selection before proceeding to payment</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h3 className="font-semibold mb-2">Offer</h3>
            <p className="text-muted-foreground">{offer.title}</p>
          </div>

          <Separator />

          <div>
            <h3 className="font-semibold mb-2">Selected Package</h3>
            <div className="bg-muted/50 p-4 rounded-lg">
              <div className="flex justify-between items-start mb-2">
                <p className="font-medium">{selectedPackage.name}</p>
                <p className="text-xl font-bold text-primary">
                  ${(Number(selectedPackage.price) / 100).toFixed(2)}
                </p>
              </div>
              <p className="text-sm text-muted-foreground">{selectedPackage.description}</p>
            </div>
          </div>

          <Separator />

          {!bookingCreated ? (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Click below to create your booking. You'll then proceed to payment.
              </p>
              <Button 
                onClick={handleCreateBooking}
                disabled={createBooking.isPending}
                className="w-full"
                size="lg"
              >
                {createBooking.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Creating Booking...
                  </>
                ) : (
                  'Create Booking'
                )}
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-green-600 bg-green-50 dark:bg-green-950 p-3 rounded-lg">
                <CheckCircle2 className="h-5 w-5" />
                <p className="font-medium">Booking created successfully!</p>
              </div>
              <p className="text-sm text-muted-foreground">
                Proceed to payment to confirm your reservation.
              </p>
              <PayWithStripeButton selectedPackage={selectedPackage} />
              <Button 
                onClick={() => navigate({ to: '/bookings' })}
                variant="outline"
                className="w-full"
              >
                View My Bookings
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
