import { useParams, useNavigate } from '@tanstack/react-router';
import { useGetOffer } from '../../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Loader2, ArrowLeft } from 'lucide-react';
import MediaPreview from '../../components/offers/MediaPreview';
import { useState } from 'react';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';

export default function OfferDetailPage() {
  const { offerId } = useParams({ from: '/offers/$offerId' });
  const { data: offer, isLoading } = useGetOffer(offerId);
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const [selectedPackageId, setSelectedPackageId] = useState<string>('');

  const handleContinueToBooking = () => {
    if (!selectedPackageId) return;
    navigate({ 
      to: '/booking/start', 
      search: { offerId, packageId: selectedPackageId } 
    });
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-16 flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!offer) {
    return (
      <div className="container mx-auto px-4 py-16">
        <Card>
          <CardContent className="py-16 text-center">
            <p className="text-muted-foreground mb-4">Offer not found</p>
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
    <div className="container mx-auto px-4 py-8">
      <Button 
        onClick={() => navigate({ to: '/offers' })} 
        variant="ghost" 
        className="mb-6 gap-2"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Offers
      </Button>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-8">
          <div>
            <h1 className="text-4xl font-bold mb-4">{offer.title}</h1>
            <p className="text-lg text-muted-foreground">{offer.description}</p>
          </div>

          {offer.multimedia.length > 0 && (
            <div>
              <h2 className="text-2xl font-semibold mb-4">Gallery</h2>
              <div className="grid gap-4 md:grid-cols-2">
                {offer.multimedia.map((media) => (
                  <MediaPreview key={media.id.toString()} media={media} />
                ))}
              </div>
            </div>
          )}

          <div>
            <h2 className="text-2xl font-semibold mb-4">Available Packages</h2>
            {offer.packages.length > 0 ? (
              <RadioGroup value={selectedPackageId} onValueChange={setSelectedPackageId}>
                <div className="space-y-4">
                  {offer.packages.map((pkg) => (
                    <Card key={pkg.id.toString()} className={selectedPackageId === pkg.id.toString() ? 'ring-2 ring-primary' : ''}>
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            <RadioGroupItem value={pkg.id.toString()} id={`pkg-${pkg.id}`} />
                            <div>
                              <Label htmlFor={`pkg-${pkg.id}`} className="text-lg font-semibold cursor-pointer">
                                {pkg.name}
                              </Label>
                              <p className="text-2xl font-bold text-primary mt-1">
                                ${(Number(pkg.price) / 100).toFixed(2)}
                              </p>
                            </div>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <p className="text-muted-foreground mb-2">{pkg.description}</p>
                        <Separator className="my-3" />
                        <p className="text-sm whitespace-pre-line">{pkg.details}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </RadioGroup>
            ) : (
              <Card>
                <CardContent className="py-8 text-center">
                  <p className="text-muted-foreground">No packages available for this offer</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        <div className="lg:col-span-1">
          <Card className="sticky top-20">
            <CardHeader>
              <CardTitle>Ready to Book?</CardTitle>
              <CardDescription>
                Select a package and continue to booking
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button 
                onClick={handleContinueToBooking}
                disabled={!selectedPackageId}
                className="w-full"
                size="lg"
              >
                Continue to Booking
              </Button>
              {!identity && (
                <p className="text-xs text-muted-foreground mt-3 text-center">
                  You'll need to login to complete your booking
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
