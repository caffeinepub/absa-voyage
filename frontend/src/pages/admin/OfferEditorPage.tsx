import { useParams, useNavigate } from '@tanstack/react-router';
import { useGetOffer, useCreateOffer, useUpdateOffer, useAddPackage } from '../../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Loader2, ArrowLeft, Save } from 'lucide-react';
import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import MultimediaEditor from '../../components/admin/MultimediaEditor';

export default function OfferEditorPage() {
  const params = useParams({ strict: false });
  const offerId = params.offerId;
  const isNewOffer = offerId === 'new';
  
  const { data: offer, isLoading } = useGetOffer(isNewOffer ? undefined : offerId);
  const createOffer = useCreateOffer();
  const updateOffer = useUpdateOffer();
  const addPackage = useAddPackage();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [currentOfferId, setCurrentOfferId] = useState<bigint | null>(null);

  // Package form
  const [pkgName, setPkgName] = useState('');
  const [pkgPrice, setPkgPrice] = useState('');
  const [pkgDescription, setPkgDescription] = useState('');
  const [pkgDetails, setPkgDetails] = useState('');

  useEffect(() => {
    if (offer && !isNewOffer) {
      setTitle(offer.title);
      setDescription(offer.description);
      setCurrentOfferId(offer.id);
    }
  }, [offer, isNewOffer]);

  const handleSaveOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      toast.error('Please fill in all fields');
      return;
    }

    try {
      if (isNewOffer) {
        const id = await createOffer.mutateAsync({ title: title.trim(), description: description.trim() });
        setCurrentOfferId(id);
        toast.success('Offer created successfully');
        navigate({ to: '/admin/offers/$offerId', params: { offerId: id.toString() } });
      } else if (currentOfferId) {
        await updateOffer.mutateAsync({ id: currentOfferId, title: title.trim(), description: description.trim() });
        toast.success('Offer updated successfully');
      }
    } catch (error) {
      toast.error('Failed to save offer');
      console.error(error);
    }
  };

  const handleAddPackage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentOfferId) {
      toast.error('Please save the offer first');
      return;
    }
    if (!pkgName.trim() || !pkgPrice || !pkgDescription.trim()) {
      toast.error('Please fill in all package fields');
      return;
    }

    const priceInCents = Math.round(parseFloat(pkgPrice) * 100);
    if (isNaN(priceInCents) || priceInCents <= 0) {
      toast.error('Please enter a valid price');
      return;
    }

    try {
      await addPackage.mutateAsync({
        offerId: currentOfferId,
        name: pkgName.trim(),
        price: BigInt(priceInCents),
        description: pkgDescription.trim(),
        details: pkgDetails.trim(),
      });
      toast.success('Package added successfully');
      setPkgName('');
      setPkgPrice('');
      setPkgDescription('');
      setPkgDetails('');
    } catch (error) {
      toast.error('Failed to add package');
      console.error(error);
    }
  };

  if (isLoading && !isNewOffer) {
    return (
      <div className="container mx-auto px-4 py-16 flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <Button 
        onClick={() => navigate({ to: '/admin' })} 
        variant="ghost" 
        className="mb-6 gap-2"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Dashboard
      </Button>

      <h1 className="text-3xl font-bold mb-8">
        {isNewOffer ? 'Create New Offer' : 'Edit Offer'}
      </h1>

      <Tabs defaultValue="basic" className="space-y-6">
        <TabsList>
          <TabsTrigger value="basic">Basic Info</TabsTrigger>
          <TabsTrigger value="packages" disabled={!currentOfferId}>Packages</TabsTrigger>
          <TabsTrigger value="media" disabled={!currentOfferId}>Multimedia</TabsTrigger>
        </TabsList>

        <TabsContent value="basic">
          <Card>
            <CardHeader>
              <CardTitle>Offer Details</CardTitle>
              <CardDescription>Basic information about the travel offer</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSaveOffer} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Title</Label>
                  <Input
                    id="title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g., Hajj 2026 Premium Package"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe the offer..."
                    rows={5}
                  />
                </div>
                <Button type="submit" disabled={createOffer.isPending || updateOffer.isPending} className="gap-2">
                  <Save className="h-4 w-4" />
                  {createOffer.isPending || updateOffer.isPending ? 'Saving...' : 'Save Offer'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="packages">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Add Package</CardTitle>
                <CardDescription>Create pricing tiers for this offer</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleAddPackage} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="pkg-name">Package Name</Label>
                    <Input
                      id="pkg-name"
                      value={pkgName}
                      onChange={(e) => setPkgName(e.target.value)}
                      placeholder="e.g., Economy, Standard, Premium"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="pkg-price">Price (USD)</Label>
                    <Input
                      id="pkg-price"
                      type="number"
                      step="0.01"
                      value={pkgPrice}
                      onChange={(e) => setPkgPrice(e.target.value)}
                      placeholder="0.00"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="pkg-description">Short Description</Label>
                    <Input
                      id="pkg-description"
                      value={pkgDescription}
                      onChange={(e) => setPkgDescription(e.target.value)}
                      placeholder="Brief package summary"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="pkg-details">Details</Label>
                    <Textarea
                      id="pkg-details"
                      value={pkgDetails}
                      onChange={(e) => setPkgDetails(e.target.value)}
                      placeholder="What's included in this package..."
                      rows={4}
                    />
                  </div>
                  <Button type="submit" disabled={addPackage.isPending}>
                    {addPackage.isPending ? 'Adding...' : 'Add Package'}
                  </Button>
                </form>
              </CardContent>
            </Card>

            {offer && offer.packages.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold mb-4">Existing Packages</h3>
                <div className="space-y-4">
                  {offer.packages.map((pkg) => (
                    <Card key={pkg.id.toString()}>
                      <CardHeader>
                        <div className="flex justify-between items-start">
                          <CardTitle className="text-lg">{pkg.name}</CardTitle>
                          <p className="text-xl font-bold text-primary">
                            ${(Number(pkg.price) / 100).toFixed(2)}
                          </p>
                        </div>
                        <CardDescription>{pkg.description}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm whitespace-pre-line">{pkg.details}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="media">
          {currentOfferId && (
            <MultimediaEditor 
              offerId={currentOfferId} 
              existingMedia={offer?.multimedia || []} 
            />
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
