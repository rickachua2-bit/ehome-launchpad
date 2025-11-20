import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TrustGuardVerification } from "@/components/ai/TrustGuardVerification";
import { SmartNegotiator } from "@/components/ai/SmartNegotiator";
import { Shield, MessageSquare } from "lucide-react";
import { useSearchParams } from "react-router-dom";

export default function AIAssistant() {
  const [searchParams] = useSearchParams();
  const propertyId = searchParams.get("propertyId") || "";
  const propertyPrice = Number(searchParams.get("price") || "0");
  const propertyLocation = searchParams.get("location") || "";

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-foreground mb-2">AI Assistant</h1>
        <p className="text-muted-foreground">
          Leverage AI-powered tools to verify properties and negotiate deals
        </p>
      </div>

      <Tabs defaultValue="trustguard" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="trustguard" className="flex items-center gap-2">
            <Shield className="h-4 w-4" />
            TrustGuard AI
          </TabsTrigger>
          <TabsTrigger value="negotiator" className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4" />
            SmartNegotiator AI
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
