import { useParams, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { PropertyCard } from '@/components/PropertyCard';
import { SharePropertyButton } from '@/components/SharePropertyButton';
import { ShareAgentProfileButton } from '@/components/ShareAgentProfileButton';
import {
  ArrowLeft,
  Star,
  Phone,
  Mail,
  MapPin,
  Home,
  Award,
  Calendar,
  MessageCircle
} from 'lucide-react';
import { Property } from '@/hooks/useProperties';

interface Agent {
  id: string;
  name: string;
  email: string;
  phone?: string;
  bio?: string;
  profile_image?: string;
  is_verified: boolean;
  rating: number;
  total_reviews: number;
  created_at: string;
}

const AgentProfile = () => {
  const { agentId } = useParams<{ agentId: string }>();
  const navigate = useNavigate();
  const [agent, setAgent] = useState<Agent | null>(null);
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (agentId) {
      fetchAgentData();
    }
  }, [agentId]);

  const fetchAgentData = async () => {
    try {
      setLoading(true);
      
      // Fetch agent details
      const { data: agentData, error: agentError } = await supabase
        .from('agents')
        .select('*')
        .eq('id', agentId)
        .single();

      if (agentError) throw agentError;
      setAgent(agentData);

      // Fetch agent's properties
      const { data: propertiesData, error: propertiesError } = await supabase
        .from('properties')
        .select(`
          *,
          agents (
            id,
            name,
            email,
            phone,
            profile_image,
            bio,
            is_verified,
            rating,
            total_reviews
          )
        `)
        .eq('agent_id', agentId)
        .order('created_at', { ascending: false });

      if (propertiesError) throw propertiesError;
      
      // Transform the data to ensure proper typing
      const transformedProperties = (propertiesData || []).map(property => ({
        ...property,
        service_apartment_details: typeof property.service_apartment_details === 'string' 
          ? JSON.parse(property.service_apartment_details as string)
          : property.service_apartment_details,
        weekday_rate: property.weekday_rate || null,
        weekend_rate: property.weekend_rate || null,
        peak_season_rates: property.peak_season_rates || []
      })) as Property[];
      
      setProperties(transformedProperties);
    } catch (err) {
      console.error('Error fetching agent data:', err);
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error || !agent) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-destructive mb-4">Agent Not Found</h1>
            <p className="text-muted-foreground mb-4">{error || 'The requested agent profile could not be found.'}</p>
            <Button onClick={() => navigate('/marketplace')}>Back to Marketplace</Button>
          </div>
        </div>
      </div>
    );
  }

  const getShareUrl = () => {
    return `${window.location.origin}/agent/${agent.id}`;
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <Button
          variant="ghost"
          onClick={() => navigate(-1)}
          className="mb-6"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>

        {/* Agent Profile Header */}
        <Card className="mb-8">
          <CardHeader className="pb-0">
            <div className="flex flex-col md:flex-row gap-6">
              <Avatar className="h-32 w-32 mx-auto md:mx-0">
                <AvatarImage src={agent.profile_image} />
                <AvatarFallback className="text-2xl">
                  {agent.name.split(' ').map(n => n[0]).join('')}
                </AvatarFallback>
              </Avatar>
              
              <div className="flex-1 space-y-4">
                <div className="text-center md:text-left">
                  <div className="flex items-center justify-center md:justify-start gap-2 mb-2">
                    <h1 className="text-3xl font-bold">{agent.name}</h1>
                    {agent.is_verified && (
                      <Badge className="bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-300">
                        ✓ Verified Agent
                      </Badge>
                    )}
                  </div>
                  
                  <div className="flex items-center justify-center md:justify-start gap-2 mb-4">
                    <div className="flex items-center gap-1">
                      <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                      <span className="font-semibold">{agent.rating}</span>
                      <span className="text-muted-foreground">
                        ({agent.total_reviews} reviews)
                      </span>
                    </div>
                  </div>

                  {agent.bio && (
                    <p className="text-muted-foreground mb-4">{agent.bio}</p>
                  )}
                </div>

                <div className="flex flex-wrap gap-2 justify-center md:justify-start">
                  <Button>
                    <MessageCircle className="h-4 w-4 mr-2" />
                    Contact Agent
                  </Button>
                  <Button variant="outline">
                    <Phone className="h-4 w-4 mr-2" />
                    Call
                  </Button>
                  <ShareAgentProfileButton
                    agentId={agent.id}
                    agentName={agent.name}
                    totalListings={properties.length}
                    variant="outline"
                    size="default"
                  />
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-muted rounded-lg">
                <Home className="h-6 w-6 mx-auto mb-2 text-primary" />
                <div className="font-semibold">{properties.length}</div>
                <div className="text-sm text-muted-foreground">Active Listings</div>
              </div>
              <div className="text-center p-4 bg-muted rounded-lg">
                <Award className="h-6 w-6 mx-auto mb-2 text-primary" />
                <div className="font-semibold">{agent.rating}</div>
                <div className="text-sm text-muted-foreground">Rating</div>
              </div>
              <div className="text-center p-4 bg-muted rounded-lg">
                <Star className="h-6 w-6 mx-auto mb-2 text-primary" />
                <div className="font-semibold">{agent.total_reviews}</div>
                <div className="text-sm text-muted-foreground">Reviews</div>
              </div>
              <div className="text-center p-4 bg-muted rounded-lg">
                <Calendar className="h-6 w-6 mx-auto mb-2 text-primary" />
                <div className="font-semibold">
                  {new Date(agent.created_at).getFullYear()}
                </div>
                <div className="text-sm text-muted-foreground">Member Since</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Separator className="my-8" />

        {/* Properties Section */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold">Properties by {agent.name}</h2>
            <div className="text-muted-foreground">
              {properties.length} {properties.length === 1 ? 'property' : 'properties'}
            </div>
          </div>

          {properties.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {properties.map(property => (
                <PropertyCard 
                  key={property.id} 
                  property={property} 
                />
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="text-center py-12">
                <Home className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                <h3 className="font-semibold mb-2">No Properties Listed</h3>
                <p className="text-muted-foreground">
                  This agent doesn't have any active property listings at the moment.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default AgentProfile;