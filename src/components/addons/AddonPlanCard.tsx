import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Check, Sparkles } from 'lucide-react';

interface AddonPlan {
  id: string;
  name: string;
  price: number;
  description: string;
  features: string[];
  usageLimits?: {
    label: string;
    value: string;
  }[];
  recommended?: boolean;
}

interface AddonPlanCardProps {
  plan: AddonPlan;
  isSubscribed: boolean;
  onSubscribe: (planId: string) => void;
  loading?: boolean;
}

export const AddonPlanCard = ({ plan, isSubscribed, onSubscribe, loading }: AddonPlanCardProps) => {
  const isFree = plan.price === 0;
  
  return (
    <Card className={`relative overflow-hidden transition-all hover:shadow-lg ${plan.recommended ? 'ring-2 ring-primary' : ''}`}>
      {plan.recommended && (
        <div className="absolute top-0 right-0 bg-gradient-to-l from-primary to-primary/80 text-primary-foreground px-3 py-1 text-xs font-medium">
          RECOMMENDED
        </div>
      )}
      
      {isFree && (
        <div className="absolute top-0 left-0 bg-gradient-to-r from-green-500 to-green-600 text-white px-3 py-1 text-xs font-bold">
          FREE FOREVER
        </div>
      )}
      
      {isSubscribed && (
        <div className={`absolute ${isFree ? 'top-10' : 'top-4'} left-4`}>
          <Badge variant="default" className="bg-success">
            <Check className="h-3 w-3 mr-1" />
            Active
          </Badge>
        </div>
      )}

      <CardHeader className="space-y-2 pb-4">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" />
          <CardTitle className="text-xl">{plan.name}</CardTitle>
        </div>
        <CardDescription>{plan.description}</CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="space-y-1">
          {isFree ? (
            <div className="text-3xl font-bold text-green-600">
              FREE
              <span className="text-sm font-normal text-muted-foreground ml-2">No payment required</span>
            </div>
          ) : (
            <div className="text-3xl font-bold text-foreground">
              ₦{plan.price.toLocaleString()}
              <span className="text-sm font-normal text-muted-foreground">/month</span>
            </div>
          )}
        </div>

        {plan.usageLimits && plan.usageLimits.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm font-medium text-foreground">Usage Limits</p>
            <div className="space-y-1">
              {plan.usageLimits.map((limit, index) => (
                <div key={index} className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{limit.label}</span>
                  <span className="font-medium text-foreground">{limit.value}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-3">
          <p className="text-sm font-medium text-foreground">Features</p>
          <ul className="space-y-2">
            {plan.features.map((feature, index) => (
              <li key={index} className="flex items-start gap-2 text-sm">
                <Check className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                <span className="text-foreground">{feature}</span>
              </li>
            ))}
          </ul>
        </div>
      </CardContent>

      <CardFooter>
        {isSubscribed ? (
          <Button variant="outline" className="w-full" disabled>
            Current Plan
          </Button>
        ) : isFree ? (
          <Button 
            className="w-full bg-green-600 hover:bg-green-700" 
            onClick={() => onSubscribe(plan.id)}
            disabled={loading}
          >
            <Sparkles className="h-4 w-4 mr-2" />
            {loading ? 'Activating...' : 'Activate Free Addon'}
          </Button>
        ) : (
          <Button 
            className="w-full" 
            onClick={() => onSubscribe(plan.id)}
            disabled={loading}
          >
            {loading ? 'Processing...' : 'Subscribe Now'}
          </Button>
        )}
      </CardFooter>
    </Card>
  );
};
