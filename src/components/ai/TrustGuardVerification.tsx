import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Shield, Upload, AlertTriangle, CheckCircle, XCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";

interface TrustGuardVerificationProps {
  propertyId: string;
  onVerificationComplete?: (result: any) => void;
}

export const TrustGuardVerification = ({ propertyId, onVerificationComplete }: TrustGuardVerificationProps) => {
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState<any>(null);
  const [documentData, setDocumentData] = useState("");
  const { toast } = useToast();
  
  const hasValidProperty = propertyId && propertyId.trim() !== "";

  const handleVerify = async () => {
    if (!hasValidProperty) {
      toast({
        title: "Property Required",
        description: "Please select a property before verifying documents.",
        variant: "destructive",
      });
      return;
    }

    if (!documentData.trim()) {
      toast({
        title: "Document Required",
        description: "Please provide document details to verify",
        variant: "destructive",
      });
      return;
    }

    setIsVerifying(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      const { data, error } = await supabase.functions.invoke("trustguard-verify", {
        body: {
          documentType: "Certificate of Occupancy",
          documentData,
          propertyId,
          userId: user?.id,
        },
      });

      if (error) throw error;

      setVerificationResult(data.verification);
      onVerificationComplete?.(data.verification);

      toast({
        title: data.verification.isVerified ? "Document Verified ✓" : "Verification Complete",
        description: `Trust Score: ${data.verification.score}/100`,
      });
    } catch (error: any) {
      console.error("Verification error:", error);
      toast({
        title: "Verification Failed",
        description: error.message || "Failed to verify document",
        variant: "destructive",
      });
    } finally {
      setIsVerifying(false);
    }
  };

  const getRiskBadge = (riskLevel: string) => {
    const variants = {
      low: "default",
      medium: "secondary",
      high: "destructive",
    } as const;
    return <Badge variant={variants[riskLevel as keyof typeof variants]}>{riskLevel.toUpperCase()} RISK</Badge>;
  };

  return (
    <Card className="border-primary/20">
      <CardHeader>
        <div className="flex items-center gap-2">
          <Shield className="h-5 w-5 text-primary" />
          <CardTitle>TrustGuard AI Verification</CardTitle>
        </div>
        <CardDescription>
          AI-powered document verification for Nigerian property documents
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {!verificationResult ? (
          <>
            <div className="space-y-2">
              <label className="text-sm font-medium">Document Details (C of O, Survey Plan, etc.)</label>
              <textarea
                className="w-full min-h-[150px] p-3 border rounded-md"
                placeholder="Paste document details or description here..."
                value={documentData}
                onChange={(e) => setDocumentData(e.target.value)}
                disabled={isVerifying}
              />
            </div>

            <Button
              onClick={handleVerify}
              disabled={isVerifying || !documentData.trim() || !hasValidProperty}
              className="w-full"
            >
              {isVerifying ? (
                <>Analyzing Document...</>
              ) : (
                <>
                  <Upload className="mr-2 h-4 w-4" />
                  Verify Document
                </>
              )}
            </Button>

            {isVerifying && (
              <div className="space-y-2">
                <Progress value={66} className="w-full" />
                <p className="text-sm text-muted-foreground text-center">
                  AI is analyzing your document...
                </p>
              </div>
            )}
          </>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
              <div className="flex items-center gap-3">
                {verificationResult.isVerified ? (
                  <CheckCircle className="h-8 w-8 text-green-500" />
                ) : (
                  <XCircle className="h-8 w-8 text-destructive" />
                )}
                <div>
                  <h3 className="font-semibold">
                    {verificationResult.isVerified ? "Document Verified" : "Verification Issues Found"}
                  </h3>
                  <p className="text-sm text-muted-foreground">Trust Score: {verificationResult.score}/100</p>
                </div>
              </div>
              {getRiskBadge(verificationResult.riskLevel)}
            </div>

            {verificationResult.concerns && verificationResult.concerns.length > 0 && (
              <div className="space-y-2">
                <h4 className="font-medium flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-orange-500" />
                  Concerns Identified
                </h4>
                <ul className="space-y-1">
                  {verificationResult.concerns.map((concern: string, idx: number) => (
                    <li key={idx} className="text-sm text-muted-foreground ml-6 list-disc">
                      {concern}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {verificationResult.recommendations && verificationResult.recommendations.length > 0 && (
              <div className="space-y-2">
                <h4 className="font-medium">Recommendations</h4>
                <ul className="space-y-1">
                  {verificationResult.recommendations.map((rec: string, idx: number) => (
                    <li key={idx} className="text-sm text-muted-foreground ml-6 list-disc">
                      {rec}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="bg-muted p-3 rounded-lg">
              <p className="text-sm font-medium mb-2">AI Analysis</p>
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">{verificationResult.analysis}</p>
            </div>

            <Button
              onClick={() => {
                setVerificationResult(null);
                setDocumentData("");
              }}
              variant="outline"
              className="w-full"
            >
              Verify Another Document
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
