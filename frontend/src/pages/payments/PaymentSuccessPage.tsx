import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useNavigate } from '@tanstack/react-router';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { useGetStripeSessionStatus } from '../../hooks/useQueries';

export default function PaymentSuccessPage() {
  const navigate = useNavigate();
  const getSessionStatus = useGetStripeSessionStatus();
  const [sessionId, setSessionId] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('session_id');
    if (id) {
      setSessionId(id);
      getSessionStatus.mutate(id);
    }
  }, []);

  return (
    <div className="container mx-auto px-4 py-16 flex items-center justify-center min-h-[60vh]">
      <Card className="max-w-md w-full">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 w-16 h-16 rounded-full bg-green-100 dark:bg-green-950 flex items-center justify-center">
            {getSessionStatus.isPending ? (
              <Loader2 className="h-8 w-8 animate-spin text-green-600" />
            ) : (
              <CheckCircle2 className="h-8 w-8 text-green-600" />
            )}
          </div>
          <CardTitle className="text-2xl">Payment Successful!</CardTitle>
          <CardDescription>
            {getSessionStatus.isPending 
              ? 'Confirming your payment...'
              : 'Your booking has been confirmed and payment processed successfully.'
            }
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <Button 
            onClick={() => navigate({ to: '/bookings' })} 
            className="w-full"
            disabled={getSessionStatus.isPending}
          >
            View My Bookings
          </Button>
          <Button 
            onClick={() => navigate({ to: '/offers' })} 
            variant="outline"
            className="w-full"
            disabled={getSessionStatus.isPending}
          >
            Browse More Offers
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
