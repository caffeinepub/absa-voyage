import { useGetAllOffers, useDeleteOffer, usePublishOffer, useUnpublishOffer } from '../../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useNavigate } from '@tanstack/react-router';
import { Loader2, Plus, Edit, Trash2, Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';
import StripePaymentSetup from '../../components/admin/StripePaymentSetup';
import { Separator } from '@/components/ui/separator';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

export default function AdminDashboardPage() {
  const { data: offers, isLoading } = useGetAllOffers();
  const deleteOffer = useDeleteOffer();
  const publishOffer = usePublishOffer();
  const unpublishOffer = useUnpublishOffer();
  const navigate = useNavigate();

  const handleDelete = async (id: bigint) => {
    try {
      await deleteOffer.mutateAsync(id);
      toast.success('Offer deleted successfully');
    } catch (error) {
      toast.error('Failed to delete offer');
      console.error(error);
    }
  };

  const handleTogglePublish = async (id: bigint, isPublished: boolean) => {
    try {
      if (isPublished) {
        await unpublishOffer.mutateAsync(id);
        toast.success('Offer unpublished');
      } else {
        await publishOffer.mutateAsync(id);
        toast.success('Offer published');
      }
    } catch (error) {
      toast.error('Failed to update offer status');
      console.error(error);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
        <p className="text-muted-foreground">
          Manage travel offers and payment settings
        </p>
      </div>

      <div className="space-y-8">
        <StripePaymentSetup />

        <Separator />

        <div>
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-2xl font-semibold">Travel Offers</h2>
              <p className="text-sm text-muted-foreground">Create and manage pilgrimage packages</p>
            </div>
            <Button onClick={() => navigate({ to: '/admin/offers/new' })} className="gap-2">
              <Plus className="h-4 w-4" />
              Create Offer
            </Button>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : offers && offers.length > 0 ? (
            <div className="grid gap-4">
              {offers.map((offer) => (
                <Card key={offer.id.toString()}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <CardTitle>{offer.title}</CardTitle>
                          <Badge variant={offer.published ? 'default' : 'secondary'}>
                            {offer.published ? 'Published' : 'Draft'}
                          </Badge>
                        </div>
                        <CardDescription className="line-clamp-2">
                          {offer.description}
                        </CardDescription>
                        <div className="flex gap-4 mt-2 text-sm text-muted-foreground">
                          <span>{offer.packages.length} package{offer.packages.length !== 1 ? 's' : ''}</span>
                          <span>{offer.multimedia.length} media item{offer.multimedia.length !== 1 ? 's' : ''}</span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleTogglePublish(offer.id, offer.published)}
                        >
                          {offer.published ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => navigate({ to: '/admin/offers/$offerId', params: { offerId: offer.id.toString() } })}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button size="sm" variant="outline">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete Offer</AlertDialogTitle>
                              <AlertDialogDescription>
                                Are you sure you want to delete "{offer.title}"? This action cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDelete(offer.id)}>
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </div>
                  </CardHeader>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="py-16 text-center">
                <p className="text-muted-foreground mb-4">No offers created yet</p>
                <Button onClick={() => navigate({ to: '/admin/offers/new' })}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Your First Offer
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
