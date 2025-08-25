import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { 
  Upload, 
  CheckCircle, 
  XCircle, 
  AlertCircle, 
  FileText, 
  CreditCard, 
  Building,
  MapPin,
  Hash
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useDocumentUpload } from '@/hooks/useDocumentUpload';
import { KycTier } from '@/hooks/useKycTiers';

interface KycDocumentUploadProps {
  userRole: 'agent' | 'developer';
  currentTier: KycTier;
  onDocumentsChange?: (hasRequiredDocs: boolean) => void;
  showOptionalDocuments?: boolean;
  isSignupFlow?: boolean;
}

interface DocumentRequirement {
  type: string;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  required: boolean;
  tier: KycTier;
  acceptedFormats: string[];
}

const documentRequirements: DocumentRequirement[] = [
  {
    type: 'nin_slip',
    label: 'Government ID',
    description: 'NIN Slip, Driver License, International Passport, or Voter Card',
    icon: CreditCard,
    required: true,
    tier: 'tier_1_basic',
    acceptedFormats: ['.jpg', '.jpeg', '.png', '.pdf']
  },
  {
    type: 'cac_certificate',
    label: 'CAC Certificate',
    description: 'Corporate Affairs Commission Certificate (Optional at signup)',
    icon: Building,
    required: false,
    tier: 'tier_2_business_lite',
    acceptedFormats: ['.jpg', '.jpeg', '.png', '.pdf']
  },
  {
    type: 'proof_of_address',
    label: 'Proof of Office Address',
    description: 'Utility bill, lease agreement, or official address proof (Optional at signup)',
    icon: MapPin,
    required: false,
    tier: 'tier_2_business_lite',
    acceptedFormats: ['.jpg', '.jpeg', '.png', '.pdf']
  }
];

export const KycDocumentUpload: React.FC<KycDocumentUploadProps> = ({
  userRole,
  currentTier,
  onDocumentsChange,
  showOptionalDocuments = false,
  isSignupFlow = false
}) => {
  const [ninNumber, setNinNumber] = useState('');
  const [tinNumber, setTinNumber] = useState('');
  const [officeAddress, setOfficeAddress] = useState('');
  const { documents, uploading, addDocument, removeDocument, uploadDocuments } = useDocumentUpload();
  const { toast } = useToast();

  // Filter documents based on tier and signup flow
  const getRelevantDocuments = () => {
    if (isSignupFlow) {
      // In signup flow, only show mandatory documents for tier 1
      return documentRequirements.filter(doc => doc.required);
    }
    
    if (showOptionalDocuments) {
      // Show all documents up to current tier + next tier
      const tierOrder = ['tier_1_basic', 'tier_2_business_lite', 'tier_3_verified_business'];
      const currentIndex = tierOrder.indexOf(currentTier);
      const maxTierIndex = Math.min(currentIndex + 1, tierOrder.length - 1);
      
      return documentRequirements.filter(doc => {
        const docTierIndex = tierOrder.indexOf(doc.tier);
        return docTierIndex <= maxTierIndex;
      });
    }
    
    // Show only required documents for current tier
    return documentRequirements.filter(doc => {
      if (doc.tier === 'tier_1_basic') return true;
      const tierOrder = ['tier_1_basic', 'tier_2_business_lite', 'tier_3_verified_business'];
      return tierOrder.indexOf(doc.tier) <= tierOrder.indexOf(currentTier);
    });
  };

  const relevantDocuments = getRelevantDocuments();

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>, documentType: string) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    const maxSize = 10 * 1024 * 1024; // 10MB

    if (file.size > maxSize) {
      toast({
        title: "File Too Large",
        description: "Please select a file smaller than 10MB.",
        variant: "destructive",
      });
      return;
    }

    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
    if (!allowedTypes.includes(file.type)) {
      toast({
        title: "Invalid File Type",
        description: "Please upload a JPG, PNG, or PDF file.",
        variant: "destructive",
      });
      return;
    }

    addDocument(file, documentType);
    
    // Notify parent component about document changes
    if (onDocumentsChange) {
      const hasRequiredDocs = checkRequiredDocuments();
      onDocumentsChange(hasRequiredDocs);
    }
  };

  const checkRequiredDocuments = () => {
    if (isSignupFlow) {
      // For signup, only require NIN and government ID
      const hasNin = ninNumber.trim().length >= 11;
      const hasId = documents.some(upload => upload.type === 'nin_slip');
      return hasNin && hasId;
    }
    
    // For tier upgrades, check all required documents for current tier
    const requiredDocs = relevantDocuments.filter(doc => doc.required);
    return requiredDocs.every(doc => 
      documents.some(upload => upload.type === doc.type)
    ) && ninNumber.trim().length >= 11;
  };

  const getDocumentStatus = (documentType: string) => {
    const upload = documents.find(doc => doc.type === documentType);
    if (!upload) return { status: 'empty', message: 'Not uploaded' };
    
    if (upload.uploading) {
      return { status: 'uploading', message: 'Uploading...' };
    }
    
    if (upload.uploaded) {
      return { status: 'uploaded', message: 'Uploaded successfully' };
    }
    
        // Note: Skip detailed document status checking for now to avoid build issues
        return { status: 'ready', message: 'Ready to upload' };
  };

  const renderDocumentUpload = (doc: DocumentRequirement) => {
    const status = getDocumentStatus(doc.type);
    const IconComponent = doc.icon;
    const upload = documents.find(d => d.type === doc.type);

    return (
      <div key={doc.type} className="border rounded-lg p-4 space-y-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-3">
            <IconComponent className="w-5 h-5 text-muted-foreground" />
            <div>
              <h4 className="font-medium flex items-center gap-2">
                {doc.label}
                {doc.required || (isSignupFlow && doc.type === 'nin_slip') ? (
                  <Badge variant="destructive" className="text-xs">
                    {isSignupFlow ? 'Required Now' : 'Required'}
                  </Badge>
                ) : (
                  <Badge variant="secondary" className="text-xs">
                    {isSignupFlow ? 'Upload Later' : `Unlock Tier ${doc.tier.split('_')[1]}`}
                  </Badge>
                )}
              </h4>
              <p className="text-sm text-muted-foreground">{doc.description}</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            {status.status === 'uploaded' && (
              <CheckCircle className="w-5 h-5 text-green-600" />
            )}
            {status.status === 'uploading' && (
              <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            )}
            {status.status === 'empty' && doc.required && (
              <AlertCircle className="w-5 h-5 text-amber-600" />
            )}
          </div>
        </div>

        {upload && upload.preview && (
          <div className="flex items-center space-x-2 p-2 bg-muted/50 rounded">
            <FileText className="w-4 h-4" />
            <span className="text-sm">{upload.file.name}</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => removeDocument(upload.id)}
              className="ml-auto h-6 w-6 p-0"
            >
              <XCircle className="w-4 h-4" />
            </Button>
          </div>
        )}

        <div className="flex items-center space-x-2">
          <Input
            type="file"
            accept={doc.acceptedFormats.join(',')}
            onChange={(e) => handleFileUpload(e, doc.type)}
            className="hidden"
            id={`upload-${doc.type}`}
          />
          <Label
            htmlFor={`upload-${doc.type}`}
            className="cursor-pointer flex-1"
          >
            <Button variant="outline" className="w-full" asChild>
              <span>
                <Upload className="w-4 h-4 mr-2" />
                {upload ? 'Replace Document' : 'Upload Document'}
              </span>
            </Button>
          </Label>
        </div>

        <p className="text-xs text-muted-foreground">
          Accepted formats: {doc.acceptedFormats.join(', ')} | Max size: 10MB
        </p>
      </div>
    );
  };

  const completionPercentage = () => {
    const totalRequired = relevantDocuments.filter(doc => doc.required).length + 1; // +1 for NIN
    let completed = ninNumber.trim().length >= 11 ? 1 : 0;
    completed += documents.filter(doc => 
      relevantDocuments.some(req => req.required && req.type === doc.type)
    ).length;
    
    return Math.round((completed / totalRequired) * 100);
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CreditCard className="w-5 h-5" />
          KYC Document Upload
          {isSignupFlow && (
            <Badge variant="outline" className="ml-auto">
              {currentTier === 'tier_1_basic' ? 'Basic Tier' : 'Business Tier'}
            </Badge>
          )}
        </CardTitle>
        
        {isSignupFlow && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Completion Progress</span>
              <span>{completionPercentage()}%</span>
            </div>
            <Progress value={completionPercentage()} className="w-full" />
          </div>
        )}
      </CardHeader>

      <CardContent className="space-y-6">
        {/* NIN Number Input */}
        <div className="space-y-2">
          <Label htmlFor="nin-number" className="flex items-center gap-2">
            <Hash className="w-4 h-4" />
            NIN Number
            <Badge variant="destructive" className="text-xs">Required</Badge>
          </Label>
          <Input
            id="nin-number"
            type="text"
            placeholder="Enter your 11-digit NIN"
            value={ninNumber}
            onChange={(e) => {
              const value = e.target.value.replace(/\D/g, '').slice(0, 11);
              setNinNumber(value);
              if (onDocumentsChange) {
                setTimeout(() => onDocumentsChange(checkRequiredDocuments()), 100);
              }
            }}
            maxLength={11}
            className="font-mono"
          />
          {ninNumber.length > 0 && ninNumber.length < 11 && (
            <p className="text-sm text-amber-600">NIN must be 11 digits</p>
          )}
        </div>

        {/* Document Uploads */}
        <div className="space-y-4">
          <h4 className="font-medium">
            {isSignupFlow ? 'Document Upload' : 'Required Documents'}
          </h4>
          {relevantDocuments.map(renderDocumentUpload)}
          
          {isSignupFlow && relevantDocuments.filter(doc => !doc.required).length > 0 && (
            <div className="mt-6 space-y-4">
              <h4 className="font-medium text-muted-foreground">Optional - Upload Later to Unlock More Features</h4>
              {documentRequirements.filter(doc => !doc.required).map(renderDocumentUpload)}
            </div>
          )}
        </div>

        {/* Additional Information for Higher Tiers */}
        {(showOptionalDocuments || currentTier !== 'tier_1_basic') && (
          <div className="space-y-4 pt-4 border-t">
            <h4 className="font-medium">Additional Information</h4>
            
            {currentTier !== 'tier_1_basic' && (
              <div className="space-y-2">
                <Label htmlFor="office-address">Office Address</Label>
                <Textarea
                  id="office-address"
                  placeholder="Enter your business office address"
                  value={officeAddress}
                  onChange={(e) => setOfficeAddress(e.target.value)}
                  rows={3}
                />
              </div>
            )}

            {currentTier === 'tier_3_verified_business' && (
              <div className="space-y-2">
                <Label htmlFor="tin-number">TIN Number (Optional)</Label>
                <Input
                  id="tin-number"
                  type="text"
                  placeholder="Enter your Tax Identification Number"
                  value={tinNumber}
                  onChange={(e) => setTinNumber(e.target.value)}
                />
              </div>
            )}
          </div>
        )}

        {isSignupFlow && (
          <div className="bg-gradient-to-r from-blue-50 to-green-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start space-x-3">
              <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5" />
              <div className="space-y-1">
                <h4 className="font-medium text-blue-900">Quick Setup - Get Started Today!</h4>
                <p className="text-sm text-blue-700">
                  <strong>Required Now:</strong> Just your NIN number and government ID to create your account.
                </p>
                <p className="text-sm text-blue-700">
                  <strong>Optional (Upload Later):</strong> CAC documents can be added anytime to unlock more features.
                </p>
                <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                  <div className="bg-white/70 rounded p-2">
                    <div className="font-medium text-gray-800">Tier 1 - Basic (Current)</div>
                    <div className="text-gray-600">5 properties, ₦500k escrow</div>
                  </div>
                  <div className="bg-white/50 rounded p-2 opacity-75">
                    <div className="font-medium text-blue-800">Tier 2 - Business (CAC)</div>
                    <div className="text-blue-600">20 properties, ₦5M escrow</div>
                  </div>
                  <div className="bg-white/50 rounded p-2 opacity-75">
                    <div className="font-medium text-green-800">Tier 3 - Fully Verified</div>
                    <div className="text-green-600">Unlimited features</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};