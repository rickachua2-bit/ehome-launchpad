import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface TourImage {
  url: string;
  name: string;
  file?: File;
}

interface GenerateTourParams {
  propertyId: string;
  tourName: string;
  images: TourImage[];
}

export const use360TourGenerator = () => {
  const [generating, setGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const uploadImage = async (file: File): Promise<string> => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Math.random()}.${fileExt}`;
    const filePath = `temp/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('360-tours')
      .upload(filePath, file);

    if (uploadError) throw uploadError;

    const { data: { publicUrl } } = supabase.storage
      .from('360-tours')
      .getPublicUrl(filePath);

    return publicUrl;
  };

  const generateTour = async ({ propertyId, tourName, images }: GenerateTourParams) => {
    try {
      setGenerating(true);
      setProgress(0);
      setError(null);

      // Upload all images first
      setProgress(10);
      const uploadedImages = await Promise.all(
        images.map(async (img, index) => {
          if (img.file) {
            const url = await uploadImage(img.file);
            setProgress(10 + (index + 1) * (30 / images.length));
            return { url, name: img.name };
          }
          return { url: img.url, name: img.name };
        })
      );

      setProgress(40);

      // Call edge function to generate 360 tour
      const { data, error } = await supabase.functions.invoke('generate-360-tour', {
        body: {
          propertyId,
          tourName,
          images: uploadedImages
        }
      });

      if (error) throw error;

      setProgress(100);
      toast.success(`360° tour generated successfully! Processed ${data.imagesProcessed}/${data.totalImages} images.`);
      
      return data;
    } catch (err: any) {
      console.error('Error generating 360 tour:', err);
      setError(err.message);
      toast.error(err.message || 'Failed to generate 360° tour');
      throw err;
    } finally {
      setGenerating(false);
    }
  };

  const getToursByProperty = async (propertyId: string) => {
    try {
      const { data, error } = await supabase
        .from('ai_360_tours')
        .select('*')
        .eq('property_id', propertyId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data;
    } catch (err: any) {
      console.error('Error fetching tours:', err);
      toast.error('Failed to load tours');
      return [];
    }
  };

  const deleteTour = async (tourId: string) => {
    try {
      const { error } = await supabase
        .from('ai_360_tours')
        .delete()
        .eq('id', tourId);

      if (error) throw error;
      toast.success('Tour deleted successfully');
    } catch (err: any) {
      console.error('Error deleting tour:', err);
      toast.error('Failed to delete tour');
      throw err;
    }
  };

  return {
    generating,
    progress,
    error,
    generateTour,
    getToursByProperty,
    deleteTour
  };
};
