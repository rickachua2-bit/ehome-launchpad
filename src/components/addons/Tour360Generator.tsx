import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent } from '@/components/ui/card';
import { X, Upload, Loader2, Sparkles } from 'lucide-react';
import { use360TourGenerator } from '@/hooks/use360TourGenerator';
import { toast } from 'sonner';

interface Tour360GeneratorProps {
  propertyId: string;
  onComplete?: (tourId: string) => void;
}

interface ImagePreview {
  file: File;
  preview: string;
  name: string;
}

export const Tour360Generator = ({ propertyId, onComplete }: Tour360GeneratorProps) => {
  const [tourName, setTourName] = useState('');
  const [images, setImages] = useState<ImagePreview[]>([]);
  const { generating, progress, generateTour } = use360TourGenerator();

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (images.length + acceptedFiles.length > 10) {
      toast.error('Maximum 10 images allowed');
      return;
    }

    const newImages = acceptedFiles.map(file => ({
      file,
      preview: URL.createObjectURL(file),
      name: file.name.replace(/\.[^/.]+$/, '')
    }));

    setImages(prev => [...prev, ...newImages]);
  }, [images]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png']
    },
    maxSize: 5 * 1024 * 1024, // 5MB
    disabled: generating || images.length >= 10
  });

  const removeImage = (index: number) => {
    setImages(prev => {
      const newImages = [...prev];
      URL.revokeObjectURL(newImages[index].preview);
      newImages.splice(index, 1);
      return newImages;
    });
  };

  const updateImageName = (index: number, name: string) => {
    setImages(prev => {
      const newImages = [...prev];
      newImages[index].name = name;
      return newImages;
    });
  };

  const handleGenerate = async () => {
    if (!tourName.trim()) {
      toast.error('Please enter a tour name');
      return;
    }

    if (images.length < 3) {
      toast.error('Please upload at least 3 images');
      return;
    }

    try {
      const data = await generateTour({
        propertyId,
        tourName,
        images: images.map(img => ({
          file: img.file,
          name: img.name,
          url: img.preview
        }))
      });

      onComplete?.(data.tourId);
      
      // Reset form
      setTourName('');
      setImages([]);
    } catch (error) {
      // Error already handled in hook
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <Label htmlFor="tourName">Tour Name</Label>
        <Input
          id="tourName"
          value={tourName}
          onChange={(e) => setTourName(e.target.value)}
          placeholder="e.g., Master Bedroom Virtual Tour"
          disabled={generating}
          className="mt-1"
        />
      </div>

      <div>
        <Label>Upload Images (3-10 images)</Label>
        <div
          {...getRootProps()}
          className={`mt-2 border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
            isDragActive ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'
          } ${generating || images.length >= 10 ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          <input {...getInputProps()} />
          <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
          <p className="text-foreground font-medium">
            {isDragActive ? 'Drop images here' : 'Drag & drop images, or click to select'}
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            PNG, JPG up to 5MB ({images.length}/10 images)
          </p>
        </div>
      </div>

      {images.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {images.map((image, index) => (
            <Card key={index}>
              <CardContent className="p-2">
                <div className="relative aspect-video mb-2">
                  <img
                    src={image.preview}
                    alt={`Preview ${index + 1}`}
                    className="w-full h-full object-cover rounded"
                  />
                  {!generating && (
                    <Button
                      variant="destructive"
                      size="icon"
                      className="absolute top-1 right-1 h-6 w-6"
                      onClick={() => removeImage(index)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>
                <Input
                  value={image.name}
                  onChange={(e) => updateImageName(index, e.target.value)}
                  placeholder="Room name"
                  disabled={generating}
                  className="text-xs"
                />
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {generating && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Generating 360° tour...</span>
            <span className="text-foreground font-medium">{progress}%</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>
      )}

      <Button
        onClick={handleGenerate}
        disabled={generating || images.length < 3 || !tourName.trim()}
        className="w-full"
        size="lg"
      >
        {generating ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Generating Tour...
          </>
        ) : (
          <>
            <Sparkles className="mr-2 h-4 w-4" />
            Generate 360° Tour
          </>
        )}
      </Button>
    </div>
  );
};
