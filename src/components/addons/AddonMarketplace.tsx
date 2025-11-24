import { useAddonSubscriptions } from '@/hooks/useAddonSubscriptions';
import { useCustomAuth } from '@/hooks/useCustomAuth';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Loader2, Sparkles, Check } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { useNavigate } from 'react-router-dom';
import { toast } from '@/hooks/use-toast';

interface AddonMarketplaceProps {
  userType?: 'agent' | 'developer';
}

export const AddonMarketplace = ({ userType }: AddonMarketplaceProps) => {
  const { user } = useCustomAuth();
  const { availableAddons, subscriptions, loading, subscribeToAddon, hasAddon } = useAddonSubscriptions();
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3].map(i => (
          <Card key={i}>
            <CardHeader>
              <Skeleton className="h-6 w-3/4 mb-2" />
              <Skeleton className="h-4 w-full" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-24 w-full" />
            </CardContent>
            <CardFooter>
              <Skeleton className="h-10 w-full" />
            </CardFooter>
          </Card>
        ))}
      </div>
    );
  }

  const handleSubscribe = async (addonId: string) => {
    try {
      // In production, integrate with payment gateway
      await subscribeToAddon(addonId, `REF-${Date.now()}`);
    } catch (error) {
      console.error('Subscription error:', error);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-foreground">Addon Marketplace</h2>
        <p className="text-muted-foreground mt-2">
          Enhance your {userType || 'account'} with powerful AI-powered tools
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {availableAddons.map(addon => {
          const isSubscribed = hasAddon(addon.addon_type);
          const price = userType === 'developer' 
            ? addon.monthly_price_developer 
            : addon.monthly_price_agent;
          const isFree = addon.monthly_price_agent === 0 && addon.monthly_price_developer === 0;

          return (
            <Card key={addon.id} className="relative overflow-hidden">
              {isFree ? (
                <div className="absolute top-4 right-4">
                  <Badge variant="secondary" className="bg-green-500 text-white">
                    FREE
                  </Badge>
                </div>
              ) : isSubscribed && (
                <div className="absolute top-4 right-4">
                  <Badge variant="default" className="bg-primary">
                    <Check className="h-3 w-3 mr-1" />
                    Active
                  </Badge>
                </div>
              )}
              
              <CardHeader>
                <div className="flex items-center gap-2 mb-2">
                  <Sparkles className="h-5 w-5 text-primary" />
                  <CardTitle className="text-xl">{addon.name}</CardTitle>
                </div>
                <CardDescription>{addon.description}</CardDescription>
              </CardHeader>

              <CardContent className="space-y-4">
                {isFree ? (
                  <div className="text-3xl font-bold text-green-600">
                    Free
                    <span className="text-sm font-normal text-muted-foreground ml-2">Always Available</span>
                  </div>
                ) : (
                  <div className="text-3xl font-bold text-foreground">
                    ₦{price.toLocaleString()}
                    <span className="text-sm font-normal text-muted-foreground">/month</span>
                  </div>
                )}

                <ul className="space-y-2">
                  {addon.features.map((feature, index) => (
                    <li key={index} className="flex items-start gap-2 text-sm text-foreground">
                      <Check className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>

              <CardFooter className="flex-col gap-2">
                {isFree && (
                  <Badge variant="outline" className="w-full justify-center text-xs">
                    Available in Property Forms
                  </Badge>
                )}
                {addon.addon_type === 'ai_360_tour' && isSubscribed ? (
                  <Button 
                    className="w-full"
                    onClick={() => {
                      toast({
                        title: "Select a Property",
                        description: "Choose a property to create a 360° tour",
                      });
                      navigate('/dashboard/agent/listings');
                    }}
                  >
                    <Sparkles className="h-4 w-4 mr-2" />
                    Create Tour
                  </Button>
                ) : isFree ? (
                  <Button 
                    className="w-full" 
                    variant="default"
                    onClick={() => {
                      toast({
                        title: "AI Content Writer Ready!",
                        description: "Navigate to Add/Edit Property to generate AI-powered descriptions",
                      });
                      navigate('/property/add');
                    }}
                  >
                    <Sparkles className="h-4 w-4 mr-2" />
                    Start Using Now
                  </Button>
                ) : isSubscribed ? (
                  <Button variant="outline" className="w-full" disabled>
                    <Check className="h-4 w-4 mr-2" />
                    Subscribed
                  </Button>
                ) : (
                  <Button 
                    className="w-full" 
                    onClick={() => handleSubscribe(addon.id)}
                  >
                    Subscribe Now - ₦{price.toLocaleString()}/month
                  </Button>
                )}
              </CardFooter>
            </Card>
          );
        })}
      </div>

      {availableAddons.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">No addons available at the moment</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
