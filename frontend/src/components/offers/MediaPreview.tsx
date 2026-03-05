import { useState } from 'react';
import { MultimediaEntry, Variant_audio_video_image } from '../../backend';
import { AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface MediaPreviewProps {
  media: MultimediaEntry;
  className?: string;
}

export default function MediaPreview({ media, className = '' }: MediaPreviewProps) {
  const [error, setError] = useState(false);

  if (!media.url || error) {
    return (
      <Alert variant="destructive" className={className}>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          Media unavailable: {media.title}
        </AlertDescription>
      </Alert>
    );
  }

  if (media.mediaType === Variant_audio_video_image.image) {
    return (
      <div className={className}>
        <img
          src={media.url}
          alt={media.title}
          className="w-full h-auto rounded-lg"
          onError={() => setError(true)}
        />
        <p className="text-sm text-muted-foreground mt-2">{media.title}</p>
      </div>
    );
  }

  if (media.mediaType === Variant_audio_video_image.video) {
    return (
      <div className={className}>
        <video
          controls
          className="w-full rounded-lg"
          onError={() => setError(true)}
        >
          <source src={media.url} />
          Your browser does not support the video tag.
        </video>
        <p className="text-sm text-muted-foreground mt-2">{media.title}</p>
      </div>
    );
  }

  if (media.mediaType === Variant_audio_video_image.audio) {
    return (
      <div className={className}>
        <p className="text-sm font-medium mb-2">{media.title}</p>
        <audio
          controls
          className="w-full"
          onError={() => setError(true)}
        >
          <source src={media.url} />
          Your browser does not support the audio tag.
        </audio>
      </div>
    );
  }

  return null;
}
