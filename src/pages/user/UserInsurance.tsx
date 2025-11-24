import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { NigerianInsuranceMarketplace } from "@/components/NigerianInsuranceMarketplace";
import { EnhancedClaimsPortal } from "@/components/EnhancedClaimsPortal";
import { SecurityMarketplace } from "@/components/SecurityMarketplace";
import { InsuranceTransparencyDashboard } from "@/components/insurance/InsuranceTransparencyDashboard";
import { InsuranceSocialProof } from "@/components/insurance/InsuranceSocialProof";
import { InsuranceReferralProgram } from "@/components/insurance/InsuranceReferralProgram";
import { Shield, AlertTriangle, Clock, TrendingUp, ShoppingCart, CheckCircle, AlertCircle, Gift } from "lucide-react";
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
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="marketplace">Insurance Plans</TabsTrigger>
          <TabsTrigger value="claims">Claims</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
          <TabsTrigger value="referrals" className="gap-1">
            <Gift className="h-4 w-4" />
            Referrals
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Transparency Dashboard */}
          <InsuranceTransparencyDashboard />

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setSelectedTab("marketplace")}>
              <CardContent className="p-6 text-center">
                <ShoppingCart className="h-12 w-12 text-primary mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Browse Plans</h3>
                <p className="text-sm text-muted-foreground">
                  Find the perfect insurance for your needs
                </p>
              </CardContent>
            </Card>

            <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setSelectedTab("claims")}>
              <CardContent className="p-6 text-center">
                <Clock className="h-12 w-12 text-success mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">File a Claim</h3>
                <p className="text-sm text-muted-foreground">
                  Fast-track claims under ₦100K in 48 hours
                </p>
              </CardContent>
            </Card>

            <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setSelectedTab("referrals")}>
              <CardContent className="p-6 text-center">
                <Gift className="h-12 w-12 text-warning mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Refer & Earn</h3>
                <p className="text-sm text-muted-foreground">
                  Get ₦500 for each friend you refer
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Social Proof */}
          <InsuranceSocialProof />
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

        <TabsContent value="referrals" className="space-y-4">
          <InsuranceReferralProgram />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default UserInsurance;