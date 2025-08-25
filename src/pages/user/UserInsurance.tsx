import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { NigerianInsuranceMarketplace } from "@/components/NigerianInsuranceMarketplace";
import { EnhancedClaimsPortal } from "@/components/EnhancedClaimsPortal";
import { SecurityMarketplace } from "@/components/SecurityMarketplace";
import { Shield, AlertTriangle, Clock, TrendingUp, ShoppingCart, CheckCircle, AlertCircle } from "lucide-react";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useCustomAuth } from "@/hooks/useCustomAuth";
import { useToast } from "@/hooks/use-toast";

interface InsurancePlan {
  id: string;
  name: string;
  type: string;
  premium: number;
  coverage_amount: number;
  status: string;
  created_at: string;
  expires_at: string;
}

interface Claim {
  id: string;
  policy_id: string;
  claim_amount: number;
  status: string;
  created_at: string;
  description: string;
}

const UserInsurance = () => {
  const [loading, setLoading] = useState(false);
  const [selectedTab, setSelectedTab] = useState("overview");
  const navigate = useNavigate();
  const { user } = useCustomAuth();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Insurance & Security</h1>
        <p className="text-muted-foreground">Manage your insurance policies, claims, and security services</p>
      </div>

      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="marketplace">Insurance Plans</TabsTrigger>
          <TabsTrigger value="claims">Claims</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <Card>
            <CardContent className="text-center py-12">
              <Shield className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Insurance & Security Dashboard</h3>
              <p className="text-muted-foreground mb-4">
                Protect your property and belongings with comprehensive insurance plans
              </p>
              <Button onClick={() => setSelectedTab("marketplace")}>Browse Insurance Plans</Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="marketplace" className="space-y-4">
          <NigerianInsuranceMarketplace />
        </TabsContent>

        <TabsContent value="claims" className="space-y-4">
          <EnhancedClaimsPortal />
        </TabsContent>

        <TabsContent value="security" className="space-y-4">
          <SecurityMarketplace />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default UserInsurance;