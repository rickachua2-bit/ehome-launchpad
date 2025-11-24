import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ClaimSubmissionForm } from "./ClaimSubmissionForm";
import { ClaimsTrackingDashboard } from "./ClaimsTrackingDashboard";
import { ClaimsHistory } from "./ClaimsHistory";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { FileText, TrendingUp, History, AlertCircle } from "lucide-react";

export const EnhancedClaimsPortal = () => {
  const [activeTab, setActiveTab] = useState("submit");
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleClaimSubmitted = () => {
    setRefreshTrigger(prev => prev + 1);
    setActiveTab("tracking");
  };

  return (
    <div className="space-y-6">
      <Alert className="border-primary/20 bg-primary/5">
        <AlertCircle className="h-4 w-4 text-primary" />
        <AlertDescription className="text-foreground">
          Submit claims digitally, track in real-time, and get instant updates. Average processing time: 48 hours.
        </AlertDescription>
      </Alert>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3 mb-6">
          <TabsTrigger value="submit" className="gap-2">
            <FileText className="h-4 w-4" />
            Submit Claim
          </TabsTrigger>
          <TabsTrigger value="tracking" className="gap-2">
            <TrendingUp className="h-4 w-4" />
            Track Claims
          </TabsTrigger>
          <TabsTrigger value="history" className="gap-2">
            <History className="h-4 w-4" />
            History
          </TabsTrigger>
        </TabsList>

        <TabsContent value="submit" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Submit Insurance Claim</CardTitle>
              <CardDescription>
                Fill in the details below to submit your claim. Upload supporting documents for faster processing.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ClaimSubmissionForm onSuccess={handleClaimSubmitted} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tracking" className="space-y-6">
          <ClaimsTrackingDashboard refreshTrigger={refreshTrigger} />
        </TabsContent>

        <TabsContent value="history" className="space-y-6">
          <ClaimsHistory />
        </TabsContent>
      </Tabs>
    </div>
  );
};
