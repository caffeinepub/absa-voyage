import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAddMultimediaEntry } from '../../hooks/useQueries';
import { toast } from 'sonner';
import MediaPreview from '../offers/MediaPreview';
import { MultimediaEntry, Variant_audio_video_image } from '../../backend';
import { Plus } from 'lucide-react';

interface MultimediaEditorProps {
  offerId: bigint;
  existingMedia: MultimediaEntry[];
}

export default function MultimediaEditor({ offerId, existingMedia }: MultimediaEditorProps) {
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [mediaType, setMediaType] = useState<Variant_audio_video_image>(Variant_audio_video_image.image);
  const addMedia = useAddMultimediaEntry();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !url.trim()) {
      toast.error('Please fill in all fields');
      return;
    }

    try {
      await addMedia.mutateAsync({ offerId, title: title.trim(), url: url.trim(), mediaType });
      toast.success('Media added successfully');
      setTitle('');
      setUrl('');
      setMediaType(Variant_audio_video_image.image);
    } catch (error) {
      toast.error('Failed to add media');
      console.error(error);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Add Multimedia</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="media-title">Title</Label>
              <Input
                id="media-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Media title"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="media-url">URL</Label>
              <Input
                id="media-url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://..."
                type="url"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="media-type">Type</Label>
              <Select 
                value={mediaType} 
                onValueChange={(value) => setMediaType(value as Variant_audio_video_image)}
              >
                <SelectTrigger id="media-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={Variant_audio_video_image.image}>Image</SelectItem>
                  <SelectItem value={Variant_audio_video_image.video}>Video</SelectItem>
                  <SelectItem value={Variant_audio_video_image.audio}>Audio</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button type="submit" disabled={addMedia.isPending} className="gap-2">
              <Plus className="h-4 w-4" />
              {addMedia.isPending ? 'Adding...' : 'Add Media'}
            </Button>
          </form>
        </CardContent>
      </Card>

      {existingMedia.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Existing Media</h3>
          <div className="grid gap-4 md:grid-cols-2">
            {existingMedia.map((media) => (
              <MediaPreview key={media.id.toString()} media={media} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
