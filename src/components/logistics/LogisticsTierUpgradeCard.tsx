import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Upload, CheckCircle, XCircle, Clock, FileText } from 'lucide-react';
import { LogisticsKycTierBadge } from './LogisticsKycTierBadge';
import { TIER_REQUIREMENTS } from '@/hooks/useLogisticsKycTiers';

interface LogisticsTierUpgradeCardProps {
  currentTier: number;
  targetTier: number;
  requiredDocuments: string[];
  uploadedDocuments: Array<{
    document_type: string;
    status: 'pending' | 'approved' | 'rejected';
    rejection_reason?: string | null;
  }>;
  canUpgrade: boolean;
  onUpgradeClick: () => void;
  onUploadClick: () => void;
}

const DOCUMENT_LABELS = {
  government_id: 'Government ID (NIN/Driver\'s License/Passport)',
  address_proof: 'Address Verification',
  vehicle_papers: 'Vehicle Papers (Ownership & Road Worthiness)',
  drivers_license: 'Driver\'s License',
  cac_certificate: 'CAC/Business Registration',
  tin_certificate: 'Tax Identification Number (TIN)',
  insurance_certificate: 'Insurance Certificate'
};

export function LogisticsTierUpgradeCard({
  currentTier,
  targetTier,
  requiredDocuments,
  uploadedDocuments,
  canUpgrade,
  onUpgradeClick,
  onUploadClick
}: LogisticsTierUpgradeCardProps) {
  const tierInfo = TIER_REQUIREMENTS[targetTier as keyof typeof TIER_REQUIREMENTS];
  
  if (!tierInfo) return null;

  const getDocumentStatus = (docType: string) => {
    const doc = uploadedDocuments.find(d => d.document_type === docType);
    return doc?.status || 'missing';
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-500" />;
      case 'rejected':
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return <FileText className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return <Badge variant="default" className="bg-green-100 text-green-800">Approved</Badge>;
      case 'pending':
        return <Badge variant="default" className="bg-yellow-100 text-yellow-800">Pending</Badge>;
      case 'rejected':
        return <Badge variant="destructive">Rejected</Badge>;
      default:
        return <Badge variant="outline">Not Uploaded</Badge>;
    }
  };

  const approvedCount = requiredDocuments.filter(doc => 
    getDocumentStatus(doc) === 'approved'
  ).length;
  
  const progress = (approvedCount / requiredDocuments.length) * 100;

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <CardTitle className="flex items-center gap-2">
              Upgrade to <LogisticsKycTierBadge tier={targetTier} showTooltip={false} />
            </CardTitle>
            <CardDescription>{tierInfo.description}</CardDescription>
          </div>
          <div className="text-right">
            <div className="text-sm text-muted-foreground">Progress</div>
            <div className="text-2xl font-bold">{approvedCount}/{requiredDocuments.length}</div>
          </div>
        </div>
        
        <Progress value={progress} className="mt-4" />
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Features */}
        <div>
          <h4 className="font-medium mb-2">What you'll get:</h4>
          <div className="grid gap-2">
            {tierInfo.limits.features.map((feature, index) => (
              <div key={index} className="flex items-center gap-2 text-sm">
                <CheckCircle className="h-4 w-4 text-green-500" />
                <span>{feature}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Limits */}
        <div className="grid grid-cols-2 gap-4">
          <div className="p-3 bg-muted rounded-lg">
            <div className="text-sm text-muted-foreground">Max Vehicles</div>
            <div className="text-lg font-semibold">
              {tierInfo.limits.max_vehicles === -1 ? 'Unlimited' : tierInfo.limits.max_vehicles}
            </div>
          </div>
          <div className="p-3 bg-muted rounded-lg">
            <div className="text-sm text-muted-foreground">Delivery Limit</div>
            <div className="text-lg font-semibold">
              {tierInfo.limits.delivery_value_limit === -1 ? 'Unlimited' : `₦${tierInfo.limits.delivery_value_limit.toLocaleString()}`}
            </div>
          </div>
        </div>

        {/* Required Documents */}
        <div>
          <h4 className="font-medium mb-3">Required Documents:</h4>
          <div className="space-y-3">
            {requiredDocuments.map((docType) => {
              const status = getDocumentStatus(docType);
              const doc = uploadedDocuments.find(d => d.document_type === docType);
              const label = DOCUMENT_LABELS[docType as keyof typeof DOCUMENT_LABELS] || docType;

              return (
                <div key={docType} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    {getStatusIcon(status)}
                    <div>
                      <div className="font-medium">{label}</div>
                      {doc?.rejection_reason && (
                        <div className="text-sm text-red-600 mt-1">
                          Reason: {doc.rejection_reason}
                        </div>
                      )}
                    </div>
                  </div>
                  {getStatusBadge(status)}
                </div>
              );
            })}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <Button
            onClick={onUploadClick}
            variant="outline"
            className="flex-1"
          >
            <Upload className="h-4 w-4 mr-2" />
            Upload Documents
          </Button>
          
          <Button
            onClick={onUpgradeClick}
            disabled={!canUpgrade}
            className="flex-1"
          >
            Submit Upgrade Request
          </Button>
        </div>

        {!canUpgrade && (
          <div className="text-sm text-muted-foreground text-center">
            Please upload and get approval for all required documents before submitting your upgrade request.
          </div>
        )}
      </CardContent>
    </Card>
  );
}