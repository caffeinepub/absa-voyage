import { useParams, useNavigate } from '@tanstack/react-router';
import { useGetBooking, useGetOffer } from '../../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Loader2, ArrowLeft, Calendar, Package, User } from 'lucide-react';
import { BookingStatus } from '../../backend';

export default function BookingDetailPage() {
  const { bookingId } = useParams({ from: '/bookings/$bookingId' });
  const { data: booking, isLoading: bookingLoading } = useGetBooking(bookingId);
  const { data: offer, isLoading: offerLoading } = useGetOffer(booking?.offerId.toString());
  const navigate = useNavigate();

  const isLoading = bookingLoading || offerLoading;
  const selectedPackage = offer?.packages.find(p => p.id === booking?.packageId);

  const getStatusColor = (status: BookingStatus) => {
    switch (status) {
      case 'paid':
        return 'default';
      case 'pending':
        return 'secondary';
      case 'cancelled':
        return 'destructive';
      default:
        return 'secondary';
    }
  };

  const formatDate = (timestamp: bigint) => {
    const date = new Date(Number(timestamp) / 1000000);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-16 flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="container mx-auto px-4 py-16">
        <Card>
          <CardContent className="py-16 text-center">
            <p className="text-muted-foreground mb-4">Booking not found</p>
            <Button onClick={() => navigate({ to: '/bookings' })} variant="outline">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Bookings
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <Button 
        onClick={() => navigate({ to: '/bookings' })} 
        variant="ghost" 
        className="mb-6 gap-2"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Bookings
      </Button>

      <Card>
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="text-2xl">Booking Details</CardTitle>
              <CardDescription className="flex items-center gap-2 mt-2">
                <Calendar className="h-4 w-4" />
                Booked on {formatDate(booking.timestamp)}
              </CardDescription>
            </div>
            <Badge variant={getStatusColor(booking.status)} className="text-sm">
              {booking.status}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h3 className="font-semibold mb-2 flex items-center gap-2">
              <Package className="h-4 w-4" />
              Offer
            </h3>
            <p className="text-lg">{offer?.title || 'Loading...'}</p>
            <p className="text-sm text-muted-foreground mt-1">{offer?.description}</p>
          </div>

          <Separator />

          {selectedPackage && (
            <>
              <div>
                <h3 className="font-semibold mb-2">Package Details</h3>
                <div className="bg-muted/50 p-4 rounded-lg">
                  <div className="flex justify-between items-start mb-2">
                    <p className="font-medium text-lg">{selectedPackage.name}</p>
                    <p className="text-2xl font-bold text-primary">
                      ${(Number(selectedPackage.price) / 100).toFixed(2)}
                    </p>
                  </div>
                  <p className="text-sm text-muted-foreground mb-3">{selectedPackage.description}</p>
                  <Separator className="my-3" />
                  <p className="text-sm whitespace-pre-line">{selectedPackage.details}</p>
                </div>
              </div>

              <Separator />
            </>
          )}

          <div>
            <h3 className="font-semibold mb-2">Booking Information</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Booking ID:</span>
                <span className="font-mono">{booking.id.toString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Status:</span>
                <Badge variant={getStatusColor(booking.status)}>{booking.status}</Badge>
              </div>
            </div>
          </div>

          {booking.status === 'pending' && selectedPackage && (
            <>
              <Separator />
              <div className="bg-yellow-50 dark:bg-yellow-950 p-4 rounded-lg">
                <p className="text-sm font-medium mb-2">Payment Required</p>
                <p className="text-sm text-muted-foreground mb-4">
                  Complete your payment to confirm this booking.
                </p>
                <Button 
                  onClick={() => navigate({ 
                    to: '/booking/start', 
                    search: { 
                      offerId: booking.offerId.toString(), 
                      packageId: booking.packageId.toString() 
                    } 
                  })}
                  className="w-full"
                >
                  Complete Payment
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
