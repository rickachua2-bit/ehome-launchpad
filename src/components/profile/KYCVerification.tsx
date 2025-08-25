import { useState } from 'react';
import { useVerifications } from '@/hooks/useVerifications';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Shield, 
  Upload, 
  FileText, 
  CheckCircle, 
  XCircle, 
  Clock,
  AlertTriangle,
  Building2,
  CreditCard,
  Users,
  Home,
  TrendingUp
} from 'lucide-react';
import { toast } from 'sonner';

export const KYCVerification = () => {
  const { 
    verifications, 
    loading, 
    submitVerification, 
    getVerificationProgress, 
    getVerificationLevel,
    isVerified 
  } = useVerifications();
  
  const [uploadingType, setUploadingType] = useState<string | null>(null);

  const verificationTypes = [
    {
      type: 'identity' as const,
      title: 'Government ID Verification',
      description: 'Upload a valid government-issued ID (NIN, Passport, or Driver\'s License)',
      icon: Shield,
      required: true,
      tier: 1
    },
    {
      type: 'income' as const,
      title: 'Income Verification',
      description: 'Provide proof of income or employment letter',
      icon: TrendingUp,
      required: false,
      tier: 2
    },
    {
      type: 'employment' as const,
      title: 'Employment Verification',
      description: 'Employment letter or business registration',
      icon: Building2,
      required: false,
      tier: 2
    },
    {
      type: 'bank_account' as const,
      title: 'Bank Account Verification',
      description: 'Bank statement or account verification',
      icon: CreditCard,
      required: false,
      tier: 3
    },
    {
      type: 'property_ownership' as const,
      title: 'Property Ownership',
      description: 'Certificate of Occupancy or property documents',
      icon: Home,
      required: false,
      tier: 3
    }
  ];

  const getStatusIcon = (type: string) => {
    const verification = verifications.find(v => v.verification_type === type);
    
    if (!verification) {
      return <Clock className="h-5 w-5 text-muted-foreground" />;
    }

    switch (verification.status) {
      case 'verified':
        return <CheckCircle className="h-5 w-5 text-emerald-600" />;
      case 'rejected':
        return <XCircle className="h-5 w-5 text-destructive" />;
      case 'pending':
        return <Clock className="h-5 w-5 text-amber-600" />;
      default:
        return <Clock className="h-5 w-5 text-muted-foreground" />;
    }
  };

  const getStatusBadge = (type: string) => {
    const verification = verifications.find(v => v.verification_type === type);
    
    if (!verification) {
      return <Badge variant="secondary">Not Submitted</Badge>;
    }

    switch (verification.status) {
      case 'verified':
        return <Badge className="bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-300">Verified</Badge>;
      case 'rejected':
        return <Badge variant="destructive">Rejected</Badge>;
      case 'pending':
        return <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-300">Pending Review</Badge>;
      default:
        return <Badge variant="secondary">Not Submitted</Badge>;
    }
  };

  const handleFileUpload = async (type: string, files: FileList | null) => {
    if (!files || files.length === 0) return;

    setUploadingType(type);
    try {
      // In a real app, you would upload files to storage and get URLs
      const documentUrls = Array.from(files).map(file => URL.createObjectURL(file));
      
      const result = await submitVerification({
        verification_type: type as any,
        document_urls: documentUrls,
        verification_data: {
          filename: files[0].name,
          uploadDate: new Date().toISOString()
        }
      });

      if (result.success) {
        toast.success('Documents uploaded successfully. Your submission is under review.');
      } else {
        toast.error('Failed to upload documents. Please try again.');
      }
    } catch (error) {
      toast.error('An error occurred while uploading documents.');
    } finally {
      setUploadingType(null);
    }
  };

  const progress = getVerificationProgress();
  const level = getVerificationLevel();

  return (
    <div className="space-y-6">
      {/* Progress Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Verification Progress
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold">Current Tier: {level.charAt(0).toUpperCase() + level.slice(1)}</h3>
              <p className="text-sm text-muted-foreground">
                Complete more verifications to unlock premium features
              </p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-primary">{progress}%</div>
              <div className="text-sm text-muted-foreground">Complete</div>
            </div>
          </div>
          <Progress value={progress} className="h-2" />
          
          {level === 'premium' && (
            <Alert className="border-emerald-200 bg-emerald-50 dark:bg-emerald-950/20">
              <CheckCircle className="h-4 w-4 text-emerald-600" />
              <AlertDescription className="text-emerald-800 dark:text-emerald-200">
                Congratulations! You're fully verified and have access to all premium features.
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Verification Types */}
      <div className="space-y-4">
        {verificationTypes.map((verificationType) => {
          const Icon = verificationType.icon;
          const verification = verifications.find(v => v.verification_type === verificationType.type);
          
          return (
            <Card key={verificationType.type} className="relative">
              <CardHeader className="pb-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <Icon className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold">{verificationType.title}</h3>
                        {verificationType.required && (
                          <Badge variant="outline" className="text-xs">Required</Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {verificationType.description}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {getStatusIcon(verificationType.type)}
                    {getStatusBadge(verificationType.type)}
                  </div>
                </div>
              </CardHeader>
              
              <CardContent className="pt-0">
                {verification?.status === 'rejected' && (
                  <Alert className="mb-4 border-destructive/50 bg-destructive/5">
                    <AlertTriangle className="h-4 w-4 text-destructive" />
                    <AlertDescription className="text-destructive">
                      Your submission was rejected. Please review the requirements and submit again.
                    </AlertDescription>
                  </Alert>
                )}

                {!verification || verification.status === 'rejected' ? (
                  <div className="space-y-3">
                    <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6 text-center">
                      <Upload className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                      <p className="text-sm text-muted-foreground mb-3">
                        Upload your {verificationType.title.toLowerCase()} documents
                      </p>
                      <Input
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png"
                        multiple
                        onChange={(e) => handleFileUpload(verificationType.type, e.target.files)}
                        disabled={uploadingType === verificationType.type}
                        className="w-full"
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Accepted formats: PDF, JPG, PNG. Max file size: 10MB per file.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">
                        Submitted on {new Date(verification.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    {verification.status === 'pending' && (
                      <p className="text-sm text-muted-foreground">
                        Your documents are currently under review. We'll notify you once the review is complete.
                      </p>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Tier Benefits */}
      <Card>
        <CardHeader>
          <CardTitle>Verification Tiers & Benefits</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4">
            <div className="p-4 border rounded-lg">
              <h4 className="font-semibold text-emerald-600 mb-2">Tier 1: Basic Verified</h4>
              <p className="text-sm text-muted-foreground mb-2">Complete identity verification</p>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• List properties on the marketplace</li>
                <li>• Basic escrow transactions</li>
                <li>• Profile verification badge</li>
              </ul>
            </div>
            
            <div className="p-4 border rounded-lg">
              <h4 className="font-semibold text-blue-600 mb-2">Tier 2: Professional Verified</h4>
              <p className="text-sm text-muted-foreground mb-2">Identity + Income/Employment verification</p>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• All Tier 1 benefits</li>
                <li>• Higher escrow transaction limits</li>
                <li>• Featured property listings</li>
                <li>• Priority customer support</li>
              </ul>
            </div>
            
            <div className="p-4 border rounded-lg bg-primary/5">
              <h4 className="font-semibold text-primary mb-2">Tier 3: Fully Verified</h4>
              <p className="text-sm text-muted-foreground mb-2">Complete all verifications</p>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• All previous tier benefits</li>
                <li>• Unlimited escrow transactions</li>
                <li>• Premium analytics and insights</li>
                <li>• Advanced marketing tools</li>
                <li>• Partnership opportunities</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};