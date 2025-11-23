import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useCustomAuth } from '@/hooks/useCustomAuth';
import { use360TourGenerator } from '@/hooks/use360TourGenerator';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, Eye, Trash2, Calendar, MapPin } from 'lucide-react';
import { Tour360Viewer } from '@/components/addons/Tour360Viewer';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

export default function Manage360Tours() {
  const { user } = useCustomAuth();
  const navigate = useNavigate();
  const { deleteTour } = use360TourGenerator();
  const [tours, setTours] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTour, setSelectedTour] = useState<any>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [tourToDelete, setTourToDelete] = useState<string | null>(null);

  const fetchTours = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('ai_360_tours')
        .select(`
          *,
          property:properties(id, title, location, images)
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTours(data || []);
    } catch (err: any) {
      console.error('Error fetching tours:', err);
      toast.error('Failed to load tours');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!tourToDelete) return;

    try {
      await deleteTour(tourToDelete);
      setTours(prev => prev.filter(t => t.id !== tourToDelete));
      setDeleteDialogOpen(false);
      setTourToDelete(null);
    } catch (error) {
      // Error handled in hook
    }
  };

  useEffect(() => {
    fetchTours();
  }, [user]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">My 360° Virtual Tours</h1>
          <p className="text-muted-foreground mt-1">
            Manage all your AI-generated property tours
          </p>
        </div>
        <Button onClick={() => navigate(-1)} variant="outline">
          Back
        </Button>
      </div>

      {selectedTour ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-foreground">{selectedTour.tour_name}</h2>
              <p className="text-muted-foreground">{selectedTour.property?.title}</p>
            </div>
            <Button onClick={() => setSelectedTour(null)} variant="outline">
              Back to List
            </Button>
          </div>
          
          <Tour360Viewer tourData={selectedTour.tour_data || []} />

          <Card>
            <CardContent className="pt-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Status</p>
                  <Badge variant={selectedTour.generation_status === 'completed' ? 'default' : 'secondary'}>
                    {selectedTour.generation_status}
                  </Badge>
                </div>
                <div>
                  <p className="text-muted-foreground">Views</p>
                  <p className="font-medium text-foreground">{selectedTour.views_count || 0}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Images</p>
                  <p className="font-medium text-foreground">{selectedTour.tour_data?.length || 0}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Created</p>
                  <p className="font-medium text-foreground">
                    {new Date(selectedTour.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tours.map(tour => (
            <Card key={tour.id} className="overflow-hidden hover:shadow-lg transition-shadow">
              <div className="aspect-video bg-muted relative">
                {tour.tour_data?.[0]?.panoramicImage ? (
                  <img
                    src={tour.tour_data[0].panoramicImage}
                    alt={tour.tour_name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="flex items-center justify-center h-full text-muted-foreground">
                    No preview
                  </div>
                )}
                <Badge 
                  variant={tour.generation_status === 'completed' ? 'default' : 'secondary'}
                  className="absolute top-2 right-2"
                >
                  {tour.generation_status}
                </Badge>
              </div>

              <CardHeader>
                <CardTitle className="text-lg">{tour.tour_name}</CardTitle>
                <CardDescription className="flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  {tour.property?.title || 'Unknown Property'}
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">
                    <Eye className="h-4 w-4 inline mr-1" />
                    {tour.views_count || 0} views
                  </span>
                  <span className="text-muted-foreground">
                    <Calendar className="h-4 w-4 inline mr-1" />
                    {new Date(tour.created_at).toLocaleDateString()}
                  </span>
                </div>

                <div className="flex gap-2">
                  <Button
                    size="sm"
                    className="flex-1"
                    onClick={() => setSelectedTour(tour)}
                    disabled={tour.generation_status !== 'completed'}
                  >
                    <Eye className="h-4 w-4 mr-1" />
                    View Tour
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setTourToDelete(tour.id);
                      setDeleteDialogOpen(true);
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {tours.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground mb-4">
              You haven't created any 360° tours yet
            </p>
            <Button onClick={() => navigate(-1)}>
              Go to Properties
            </Button>
          </CardContent>
        </Card>
      )}

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete 360° Tour</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this tour? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
