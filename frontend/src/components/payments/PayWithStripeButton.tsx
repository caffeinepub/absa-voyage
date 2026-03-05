import { Button } from '@/components/ui/button';
import { useCreateCheckoutSession } from '../../hooks/useCreateCheckoutSession';
import { toast } from 'sonner';
import { CreditCard, Loader2 } from 'lucide-react';
import type { TravelPackage } from '../../backend';

interface PayWithStripeButtonProps {
  selectedPackage: TravelPackage;
  disabled?: boolean;
}

export default function PayWithStripeButton({ selectedPackage, disabled }: PayWithStripeButtonProps) {
  const createCheckout = useCreateCheckoutSession();

  const handlePayment = async () => {
    try {
      const items = [{
        productName: selectedPackage.name,
        productDescription: selectedPackage.description,
        priceInCents: BigInt(selectedPackage.price),
        currency: 'usd',
        quantity: BigInt(1),
      }];

      const session = await createCheckout.mutateAsync(items);
      
      if (!session?.url) {
        throw new Error('Stripe session missing url');
      }

      window.location.href = session.url;
    } catch (error) {
      toast.error('Failed to initiate payment');
      console.error(error);
    }
  };

  return (
    <Button 
      onClick={handlePayment} 
      disabled={disabled || createCheckout.isPending}
      size="lg"
      className="gap-2"
    >
      {createCheckout.isPending ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" />
          Processing...
        </>
      ) : (
        <>
          <CreditCard className="h-4 w-4" />
          Pay with Stripe
        </>
      )}
    </Button>
  );
}
