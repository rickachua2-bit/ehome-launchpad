import { Tour360Generator } from '@/components/addons/Tour360Generator';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Sparkles } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { useAddonSubscriptions } from '@/hooks/useAddonSubscriptions';
import { useEffect } from 'react';
import { toast } from '@/hooks/use-toast';

export default function Create360Tour() {
  const navigate = useNavigate();
  const { propertyId } = useParams();
  const { hasAddon, loading } = useAddonSubscriptions();
  
  useEffect(() => {
    if (!loading && !hasAddon('ai_360_tour')) {
      toast({
        title: "Subscription Required",
        description: "You need to subscribe to the AI 360 Tour Generator addon to use this feature.",
        variant: "destructive",
      });
      navigate('/dashboard/agent/addons');
    }
  }, [hasAddon, loading, navigate]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!hasAddon('ai_360_tour')) {
    return null;
  }
  
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold">Create 360° Virtual Tour</h1>
          </div>
          <p className="text-muted-foreground mt-1">
            Upload 3-10 images to generate an immersive panoramic tour using AI
          </p>
        </div>
        <Button onClick={() => navigate(-1)} variant="outline">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
      </div>

      <Card className="shadow-soft border-0">
        <CardContent className="pt-6">
          <Tour360Generator
            propertyId={propertyId || ''}
            onComplete={(tourId) => {
              toast({
                title: "Tour Created Successfully!",
                description: "Your 360° virtual tour has been generated.",
              });
              navigate('/dashboard/agent/addons/360-tours');
            }}
          />
        </CardContent>
      </Card>
    </div>
  );
}
