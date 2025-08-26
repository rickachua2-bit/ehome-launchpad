import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { 
  CheckCircle, 
  Upload, 
  Star, 
  Shield, 
  Zap, 
  Users, 
  TrendingUp,
  Clock,
  AlertCircle,
  FileText,
  CreditCard
} from 'lucide-react';
import { useVendorPermissions, type VendorTier } from '@/hooks/useVendorPermissions';

interface VendorTierUpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentTier: VendorTier;
  onUpgradeSuccess: () => void;
}

interface TierFeatures {
  maxProducts: string;
  features: string[];
  upgradeFee: number;
  processingTime: string;
  requiredDocs: string[];
  optionalDocs: string[];
  color: string;
  icon: React.ReactNode;
}

const tierDetails: Record<VendorTier, TierFeatures> = {
  tier_1_basic: {
    maxProducts: '20',
    features: ['Basic listing', 'Escrow protection', 'Customer support'],
    upgradeFee: 0,
    processingTime: 'Instant',
    requiredDocs: [],
    optionalDocs: [],
    color: 'text-muted-foreground',
    icon: <Users className="h-5 w-5" />
  },
  tier_2_verified: {
    maxProducts: '50',
    features: ['Enhanced visibility', 'Promotions', 'Bulk upload', 'Priority support'],
    upgradeFee: 15000,
    processingTime: 'Instant (auto-approved)',
    requiredDocs: [],
    optionalDocs: ['CAC Document', 'Business Permit'],
    color: 'text-success',
    icon: <Shield className="h-5 w-5" />
  },
  tier_3_trusted: {
    maxProducts: 'Unlimited',
    features: ['Featured placement', 'Trusted badge', 'Advanced analytics', 'Dedicated support'],
    upgradeFee: 35000,
    processingTime: '24-48 hours',
    requiredDocs: ['CAC Document', 'Business Permit'],
    optionalDocs: [],
    color: 'text-warning',
    icon: <Star className="h-5 w-5" />
  }
};

export const VendorTierUpgradeModal: React.FC<VendorTierUpgradeModalProps> = ({
  isOpen,
  onClose,
  currentTier,
  onUpgradeSuccess
}) => {
  const { toast } = useToast();
  const [selectedTier, setSelectedTier] = useState<VendorTier | null>(null);
  const [step, setStep] = useState<'select' | 'upload' | 'payment' | 'processing' | 'success'>('select');
  const [uploading, setUploading] = useState(false);
  const [uploadedDocs, setUploadedDocs] = useState<Record<string, string>>({});
  const [processing, setProcessing] = useState(false);

  const getAvailableUpgrades = (): VendorTier[] => {
    if (currentTier === 'tier_1_basic') return ['tier_2_verified'];
    if (currentTier === 'tier_2_verified') return ['tier_3_trusted'];
    return [];
  };

  const handleFileUpload = async (file: File, docType: string) => {
    setUploading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}_${docType}.${fileExt}`;
      
      const { data, error } = await supabase.storage
        .from('vendor-uploads')
        .upload(`tier-upgrade-docs/${fileName}`, file);

      if (error) throw error;

      const { data: { publicUrl } } = supabase.storage
        .from('vendor-uploads')
        .getPublicUrl(data.path);

      setUploadedDocs(prev => ({
        ...prev,
        [docType]: publicUrl
      }));

      toast({
        title: "Document uploaded",
        description: `${docType.replace('_', ' ')} uploaded successfully`,
      });
    } catch (error: any) {
      toast({
        title: "Upload failed",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  const handleUpgradeRequest = async () => {
    if (!selectedTier) return;
    
    setProcessing(true);
    try {
      const { data, error } = await supabase.functions.invoke('vendor-tier-upgrade', {
        body: {
          requested_tier: selectedTier,
          documents: {
            cac_document: uploadedDocs.cac_document,
            business_permit: uploadedDocs.business_permit,
            identity_document: uploadedDocs.identity_document
          }
        }
      });

      if (error) throw error;

      if (data.status === 'approved') {
        setStep('success');
        setTimeout(() => {
          onUpgradeSuccess();
          onClose();
          setStep('select');
          setSelectedTier(null);
          setUploadedDocs({});
        }, 3000);
      } else {
        setStep('processing');
      }

      toast({
        title: "Upgrade request submitted",
        description: data.message,
      });
    } catch (error: any) {
      toast({
        title: "Upgrade failed",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setProcessing(false);
    }
  };

  const renderStepContent = () => {
    switch (step) {
      case 'select':
        return (
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <h3 className="text-lg font-semibold">Choose Your Upgrade</h3>
              <p className="text-muted-foreground">
                Unlock more features and grow your business with higher tiers
              </p>
            </div>
            
            <div className="grid gap-4">
              {getAvailableUpgrades().map((tier) => {
                const details = tierDetails[tier];
                const isSelected = selectedTier === tier;
                
                return (
                  <Card 
                    key={tier}
                    className={`cursor-pointer transition-all ${
                      isSelected ? 'ring-2 ring-primary' : 'hover:shadow-md'
                    }`}
                    onClick={() => setSelectedTier(tier)}
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className={details.color}>
                            {details.icon}
                          </div>
                          <CardTitle className="text-lg">
                            {tier.replace('tier_', 'Tier ').replace('_', ' ')}
                          </CardTitle>
                        </div>
                        <Badge variant="secondary">
                          ₦{details.upgradeFee.toLocaleString()}
                        </Badge>
                      </div>
                      <CardDescription>
                        Up to {details.maxProducts} products • {details.processingTime}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div>
                          <h4 className="font-medium mb-2">Features included:</h4>
                          <ul className="text-sm text-muted-foreground space-y-1">
                            {details.features.map((feature, idx) => (
                              <li key={idx} className="flex items-center gap-2">
                                <CheckCircle className="h-4 w-4 text-success" />
                                {feature}
                              </li>
                            ))}
                          </ul>
                        </div>
                        
                        {(details.requiredDocs.length > 0 || details.optionalDocs.length > 0) && (
                          <div>
                            <h4 className="font-medium mb-2">Documentation:</h4>
                            <div className="text-sm text-muted-foreground space-y-1">
                              {details.requiredDocs.map((doc, idx) => (
                                <div key={idx} className="flex items-center gap-2">
                                  <AlertCircle className="h-4 w-4 text-destructive" />
                                  {doc} (Required)
                                </div>
                              ))}
                              {details.optionalDocs.map((doc, idx) => (
                                <div key={idx} className="flex items-center gap-2">
                                  <FileText className="h-4 w-4 text-muted-foreground" />
                                  {doc} (Optional)
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
            
            <div className="flex gap-3">
              <Button 
                variant="outline" 
                className="flex-1"
                onClick={onClose}
              >
                Cancel
              </Button>
              <Button 
                className="flex-1"
                disabled={!selectedTier}
                onClick={() => {
                  const details = tierDetails[selectedTier!];
                  if (details.requiredDocs.length > 0 || details.optionalDocs.length > 0) {
                    setStep('upload');
                  } else {
                    handleUpgradeRequest();
                  }
                }}
              >
                Continue
              </Button>
            </div>
          </div>
        );

      case 'upload':
        const selectedDetails = selectedTier ? tierDetails[selectedTier] : null;
        if (!selectedDetails) return null;

        return (
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <h3 className="text-lg font-semibold">Upload Documents</h3>
              <p className="text-muted-foreground">
                Upload your business documents to verify your tier upgrade
              </p>
            </div>

            <div className="space-y-4">
              {selectedDetails.requiredDocs.map((doc) => (
                <div key={doc} className="space-y-2">
                  <Label htmlFor={doc} className="flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 text-destructive" />
                    {doc} (Required)
                  </Label>
                  <Input
                    id={doc}
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        handleFileUpload(file, doc.toLowerCase().replace(' ', '_'));
                      }
                    }}
                    disabled={uploading}
                  />
                  {uploadedDocs[doc.toLowerCase().replace(' ', '_')] && (
                    <div className="flex items-center gap-2 text-sm text-success">
                      <CheckCircle className="h-4 w-4" />
                      Document uploaded successfully
                    </div>
                  )}
                </div>
              ))}

              {selectedDetails.optionalDocs.map((doc) => (
                <div key={doc} className="space-y-2">
                  <Label htmlFor={doc} className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-muted-foreground" />
                    {doc} (Optional)
                  </Label>
                  <Input
                    id={doc}
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        handleFileUpload(file, doc.toLowerCase().replace(' ', '_'));
                      }
                    }}
                    disabled={uploading}
                  />
                  {uploadedDocs[doc.toLowerCase().replace(' ', '_')] && (
                    <div className="flex items-center gap-2 text-sm text-success">
                      <CheckCircle className="h-4 w-4" />
                      Document uploaded successfully
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="flex gap-3">
              <Button 
                variant="outline" 
                className="flex-1"
                onClick={() => setStep('select')}
              >
                Back
              </Button>
              <Button 
                className="flex-1"
                disabled={
                  processing || 
                  uploading || 
                  selectedDetails.requiredDocs.some(doc => 
                    !uploadedDocs[doc.toLowerCase().replace(' ', '_')]
                  )
                }
                onClick={handleUpgradeRequest}
              >
                {processing ? 'Processing...' : 'Submit Upgrade Request'}
              </Button>
            </div>
          </div>
        );

      case 'processing':
        return (
          <div className="text-center space-y-6 py-8">
            <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
              <Clock className="h-8 w-8 text-primary animate-pulse" />
            </div>
            <div className="space-y-2">
              <h3 className="text-lg font-semibold">Processing Your Upgrade</h3>
              <p className="text-muted-foreground">
                Your tier upgrade request is being reviewed. We'll notify you once it's complete.
              </p>
            </div>
            <Progress value={66} className="w-full max-w-md mx-auto" />
            <Button onClick={onClose} className="w-full max-w-md">
              Continue to Dashboard
            </Button>
          </div>
        );

      case 'success':
        return (
          <div className="text-center space-y-6 py-8">
            <div className="mx-auto w-16 h-16 bg-success/10 rounded-full flex items-center justify-center">
              <CheckCircle className="h-8 w-8 text-success" />
            </div>
            <div className="space-y-2">
              <h3 className="text-lg font-semibold text-success">Upgrade Successful!</h3>
              <p className="text-muted-foreground">
                Welcome to {selectedTier?.replace('tier_', 'Tier ').replace('_', ' ')}! 
                You now have access to enhanced features.
              </p>
            </div>
            <Progress value={100} className="w-full max-w-md mx-auto" />
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Upgrade Your Vendor Tier
          </DialogTitle>
        </DialogHeader>
        
        {renderStepContent()}
      </DialogContent>
    </Dialog>
  );
};