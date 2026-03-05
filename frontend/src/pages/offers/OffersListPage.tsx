import { useGetAllPublishedOffers } from '../../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useNavigate } from '@tanstack/react-router';
import { Loader2, Package } from 'lucide-react';

export default function OffersListPage() {
  const { data: offers, isLoading } = useGetAllPublishedOffers();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen">
      <div 
        className="relative bg-cover bg-center py-24 md:py-32"
        style={{ backgroundImage: 'url(/assets/generated/hero-bg.dim_1600x900.png)' }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-background/80 to-background" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Sacred Journeys to Mecca
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground">
              Experience the spiritual journey of a lifetime with our carefully curated Hajj and Umrah packages
            </p>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-2">Available Offers</h2>
          <p className="text-muted-foreground">
            Browse our selection of pilgrimage packages designed for your spiritual journey
          </p>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : offers && offers.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {offers.map((offer) => (
              <Card key={offer.id.toString()} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CardTitle>{offer.title}</CardTitle>
                  <CardDescription className="line-clamp-2">
                    {offer.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
                    <Package className="h-4 w-4" />
                    <span>{offer.packages.length} package{offer.packages.length !== 1 ? 's' : ''} available</span>
                  </div>
                  <Button 
                    onClick={() => navigate({ to: '/offers/$offerId', params: { offerId: offer.id.toString() } })}
                    className="w-full"
                  >
                    View Details
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="py-16 text-center">
              <p className="text-muted-foreground">No offers available at the moment. Please check back later.</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
