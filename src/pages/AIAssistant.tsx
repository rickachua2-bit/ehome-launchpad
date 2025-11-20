import { useState, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TrustGuardVerification } from "@/components/ai/TrustGuardVerification";
import { SmartNegotiator } from "@/components/ai/SmartNegotiator";
import { Shield, MessageSquare, Sparkles, Plus } from "lucide-react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useCustomAuth } from "@/hooks/useCustomAuth";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function AIAssistant() {
  const [searchParams] = useSearchParams();
  const { user } = useCustomAuth();
  const [properties, setProperties] = useState<any[]>([]);
  const [selectedProperty, setSelectedProperty] = useState<any>(null);
  const navigate = useNavigate();
  
  const propertyIdFromUrl = searchParams.get("propertyId") || "";
  const propertyPriceFromUrl = Number(searchParams.get("price") || "0");
  const propertyLocationFromUrl = searchParams.get("location") || "";

  useEffect(() => {
    const fetchProperties = async () => {
      if (!user?.id) return;
      
      const { data } = await supabase
        .from('properties')
        .select('*')
        .eq('agent_id', user.id)
        .order('created_at', { ascending: false });
      
      if (data) {
        setProperties(data);
        // Auto-select first property or property from URL
        if (propertyIdFromUrl && data.find(p => p.id === propertyIdFromUrl)) {
          setSelectedProperty(data.find(p => p.id === propertyIdFromUrl));
        } else if (data.length > 0) {
          setSelectedProperty(data[0]);
        }
      }
    };
    
    fetchProperties();
  }, [user, propertyIdFromUrl]);

  const propertyId = selectedProperty?.id || propertyIdFromUrl;
  const propertyPrice = selectedProperty?.price || propertyPriceFromUrl;
  const propertyLocation = selectedProperty?.location || propertyLocationFromUrl;

  return (
    <div className="container mx-auto p-6 max-w-5xl">
      {/* Header Section */}
      <div className="mb-8 text-center">
        <div className="inline-flex items-center gap-2 mb-3">
          <Sparkles className="h-8 w-8 text-primary animate-pulse" />
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            AI Assistant
          </h1>
        </div>
        <p className="text-muted-foreground text-lg">
          Leverage cutting-edge AI to verify documents and negotiate deals with confidence
        </p>
      </div>

      {/* Property Selection or Empty State */}
      {properties.length > 0 ? (
        <Card className="mb-6 border-primary/20">
          <CardHeader>
            <CardTitle className="text-lg">Select Property</CardTitle>
            <CardDescription>Choose a property to use with AI tools</CardDescription>
          </CardHeader>
          <CardContent>
            <Select
              value={selectedProperty?.id}
              onValueChange={(value) => {
                const prop = properties.find(p => p.id === value);
                setSelectedProperty(prop);
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select a property" />
              </SelectTrigger>
              <SelectContent>
                {properties.map((property) => (
                  <SelectItem key={property.id} value={property.id}>
                    {property.title} - {property.location} (₦{property.price?.toLocaleString()})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>
      ) : (
        <Card className="mb-6 border-orange-500/20 bg-orange-50 dark:bg-orange-950/20">
          <CardHeader>
            <CardTitle className="text-lg text-orange-600 dark:text-orange-400">No Properties Available</CardTitle>
            <CardDescription>Add a property to start using AI Assistant features</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              You need to have at least one property listed to use TrustGuard AI and SmartNegotiator AI features.
            </p>
            <Button onClick={() => navigate('/dashboard/agent/add-property')} variant="outline">
              <Plus className="mr-2 h-4 w-4" />
              Add Your First Property
            </Button>
          </CardContent>
        </Card>
      )}

      {/* AI Tools Tabs */}
      <Tabs defaultValue="trustguard" className="w-full">
        <TabsList className="grid w-full grid-cols-2 h-12">
          <TabsTrigger value="trustguard" className="flex items-center gap-2 text-base">
            <Shield className="h-5 w-5" />
            <span className="hidden sm:inline">TrustGuard AI</span>
            <span className="sm:hidden">TrustGuard</span>
          </TabsTrigger>
          <TabsTrigger value="negotiator" className="flex items-center gap-2 text-base">
            <MessageSquare className="h-5 w-5" />
            <span className="hidden sm:inline">SmartNegotiator AI</span>
            <span className="sm:hidden">SmartNegotiator</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="trustguard" className="mt-6">
          <TrustGuardVerification
            propertyId={propertyId}
            onVerificationComplete={(result) => {
              console.log("Verification complete:", result);
            }}
          />
        </TabsContent>

        <TabsContent value="negotiator" className="mt-6">
          <SmartNegotiator
            propertyId={propertyId}
            propertyPrice={propertyPrice}
            propertyLocation={propertyLocation}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
