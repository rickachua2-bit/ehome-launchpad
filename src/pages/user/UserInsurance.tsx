import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { NigerianInsuranceMarketplace } from "@/components/NigerianInsuranceMarketplace";
import { EnhancedClaimsPortal } from "@/components/insurance/EnhancedClaimsPortal";
import { SecurityMarketplace } from "@/components/SecurityMarketplace";
import { InsuranceTransparencyDashboard } from "@/components/insurance/InsuranceTransparencyDashboard";
import { InsuranceSocialProof } from "@/components/insurance/InsuranceSocialProof";
import { InsuranceReferralProgram } from "@/components/insurance/InsuranceReferralProgram";
import { InsuranceEducationHub } from "@/components/insurance/InsuranceEducationHub";
import { InsurancePlanComparison } from "@/components/insurance/InsurancePlanComparison";
import { PremiumCalculator } from "@/components/insurance/PremiumCalculator";
import { InsuranceAnalyticsDashboard } from "@/components/insurance/InsuranceAnalyticsDashboard";
import { PolicyDocumentsHub } from "@/components/insurance/PolicyDocumentsHub";
import { AutomatedRenewalManager } from "@/components/insurance/AutomatedRenewalManager";
import { SmartRecommendationsEngine } from "@/components/insurance/SmartRecommendationsEngine";
import { NotificationCenter } from "@/components/insurance/NotificationCenter";
import { InsuranceSupportChat } from "@/components/insurance/InsuranceSupportChat";
import { AIInsuranceAdvisor } from "@/components/insurance/AIInsuranceAdvisor";
import { ShoppingCart, Clock, Gift, Sparkles } from "lucide-react";
import { useState } from "react";

const UserInsurance = () => {
  const [selectedTab, setSelectedTab] = useState("overview");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Insurance & Security</h1>
        <p className="text-muted-foreground">Manage your insurance policies, claims, and security services</p>
      </div>

      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-7 lg:grid-cols-14">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="marketplace">Plans</TabsTrigger>
          <TabsTrigger value="claims">Claims</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="documents">Documents</TabsTrigger>
          <TabsTrigger value="renewals">Renewals</TabsTrigger>
          <TabsTrigger value="recommendations">AI Tips</TabsTrigger>
          <TabsTrigger value="advisor" className="gap-1">
            <Sparkles className="h-4 w-4" />
            AI Advisor
          </TabsTrigger>
          <TabsTrigger value="notifications">Alerts</TabsTrigger>
          <TabsTrigger value="support">Support</TabsTrigger>
          <TabsTrigger value="education">Learn</TabsTrigger>
          <TabsTrigger value="compare">Compare</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
          <TabsTrigger value="referrals" className="gap-1">
            <Gift className="h-4 w-4" />
            Referrals
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <InsuranceTransparencyDashboard />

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

          <InsuranceSocialProof />
        </TabsContent>

        <TabsContent value="marketplace" className="space-y-4">
          <NigerianInsuranceMarketplace />
        </TabsContent>

        <TabsContent value="claims" className="space-y-4">
          <EnhancedClaimsPortal />
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <InsuranceAnalyticsDashboard />
        </TabsContent>

        <TabsContent value="documents" className="space-y-4">
          <PolicyDocumentsHub />
        </TabsContent>

        <TabsContent value="renewals" className="space-y-4">
          <AutomatedRenewalManager />
        </TabsContent>

        <TabsContent value="recommendations" className="space-y-4">
          <SmartRecommendationsEngine />
        </TabsContent>

        <TabsContent value="advisor" className="space-y-4">
          <AIInsuranceAdvisor />
        </TabsContent>

        <TabsContent value="notifications" className="space-y-4">
          <NotificationCenter />
        </TabsContent>

        <TabsContent value="support" className="space-y-4">
          <InsuranceSupportChat />
        </TabsContent>

        <TabsContent value="education" className="space-y-4">
          <InsuranceEducationHub />
        </TabsContent>

        <TabsContent value="compare" className="space-y-4">
          <InsurancePlanComparison />
          <PremiumCalculator />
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
