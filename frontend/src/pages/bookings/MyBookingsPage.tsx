import { useGetCustomerBookings, useGetOffer } from '../../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useNavigate } from '@tanstack/react-router';
import { Loader2, Calendar, Package } from 'lucide-react';
import { BookingStatus } from '../../backend';

function BookingCard({ booking }: { booking: any }) {
  const navigate = useNavigate();
  const { data: offer } = useGetOffer(booking.offerId.toString());
  
  const selectedPackage = offer?.packages.find(p => p.id === booking.packageId);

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
      day: 'numeric' 
    });
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-start">
          <div>
            <CardTitle>{offer?.title || 'Loading...'}</CardTitle>
            <CardDescription className="flex items-center gap-2 mt-1">
              <Calendar className="h-3 w-3" />
              {formatDate(booking.timestamp)}
            </CardDescription>
          </div>
          <Badge variant={getStatusColor(booking.status)}>
            {booking.status}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        {selectedPackage && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
            <Package className="h-4 w-4" />
            <span>{selectedPackage.name} - ${(Number(selectedPackage.price) / 100).toFixed(2)}</span>
          </div>
        )}
        <Button 
          onClick={() => navigate({ to: '/bookings/$bookingId', params: { bookingId: booking.id.toString() } })}
          variant="outline"
          className="w-full"
        >
          View Details
        </Button>
      </CardContent>
    </Card>
  );
}

export default function MyBookingsPage() {
  const { data: bookings, isLoading } = useGetCustomerBookings();
  const navigate = useNavigate();

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">My Bookings</h1>
        <p className="text-muted-foreground">
          View and manage your pilgrimage reservations
        </p>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : bookings && bookings.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {bookings.map((booking) => (
            <BookingCard key={booking.id.toString()} booking={booking} />
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="py-16 text-center">
            <p className="text-muted-foreground mb-4">You haven't made any bookings yet</p>
            <Button onClick={() => navigate({ to: '/offers' })}>
              Browse Offers
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
