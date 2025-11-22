import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useCustomAuth } from '@/hooks/useCustomAuth';
import { 
  FileText, 
  Shield, 
  Upload, 
  CreditCard, 
  AlertCircle, 
  CheckCircle,
  Scale,
  FileCheck,
  Eye,
  Download
} from 'lucide-react';

interface LegalService {
  id: string;
  type: 'document_preparation' | 'document_verification';
  title: string;
  description: string;
  icon: any;
}

interface PricingTier {
  id: 'basic' | 'standard' | 'premium';
  name: string;
  price: number;
  description: string;
  features: string[];
}

const legalServices: LegalService[] = [
  {
    id: 'document_preparation',
    type: 'document_preparation',
    title: 'Document Preparation',
    description: 'Professional legal document drafting and preparation services',
    icon: FileText
  },
  {
    id: 'document_verification',
    type: 'document_verification', 
    title: 'Document Verification',
    description: 'Verify the authenticity and validity of legal documents',
    icon: Shield
  }
];

const documentTypes = {
  document_preparation: [
    'Deed of Agreement',
    'Assignment Document', 
    'Tenancy Agreement',
    'Title Document',
    'Purchase Agreement',
    'Lease Agreement'
  ],
  document_verification: [
    'Deed of Assignment',
    'Deed of Title', 
    'Certificate of Occupancy (C of O)',
    'Survey Plan',
    'Building Plan',
    'Purchase Receipt'
  ]
};

const [pricingTiers, setPricingTiers] = useState<PricingTier[]>([
  {
    id: 'basic',
    name: 'Basic',
    price: 25000,
    description: 'Simple document check or basic preparation',
    features: [
      'Single document review/preparation',
      'Basic legal compliance check',
      '48-hour turnaround',
      'Email support'
    ]
  },
  {
    id: 'standard', 
    name: 'Standard',
    price: 50000,
    description: 'Multiple documents or deeper verification',
    features: [
      'Up to 3 documents',
      'Comprehensive verification',
      'Legal opinion included',
      '24-hour turnaround',
      'Phone & email support'
    ]
  },
  {
    id: 'premium',
    name: 'Premium', 
    price: 100000,
    description: 'Full verification + legal document drafting',
    features: [
      'Unlimited documents',
      'Full legal verification & drafting',
      'Court-ready documentation',
      'Express 12-hour turnaround',
      'Dedicated legal advisor',
      'Legal consultation included'
    ]
  }
]);

export const LegalServicesHub = () => {
  const [selectedService, setSelectedService] = useState<string>('');
  const [selectedTier, setSelectedTier] = useState<string>('');
  const [documentType, setDocumentType] = useState<string>('');
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingPricing, setLoadingPricing] = useState(false);
  const [pricingTiers, setPricingTiers] = useState<PricingTier[]>([
    {
      id: 'basic',
      name: 'Basic',
      price: 25000,
      description: 'Simple document check or basic preparation',
      features: [
        'Single document review/preparation',
        'Basic legal compliance check',
        '48-hour turnaround',
        'Email support'
      ]
    },
    {
      id: 'standard', 
      name: 'Standard',
      price: 50000,
      description: 'Multiple documents or deeper verification',
      features: [
        'Up to 3 documents',
        'Comprehensive verification',
        'Legal opinion included',
        '24-hour turnaround',
        'Phone & email support'
      ]
    },
    {
      id: 'premium',
      name: 'Premium', 
      price: 100000,
      description: 'Full verification + legal document drafting',
      features: [
        'Unlimited documents',
        'Full legal verification & drafting',
        'Court-ready documentation',
        'Express 12-hour turnaround',
        'Dedicated legal advisor',
        'Legal consultation included'
      ]
    }
  ]);
  const { user } = useCustomAuth();
  const { toast } = useToast();

  // Fetch dynamic pricing when service type and document type are selected
  const fetchDynamicPricing = async () => {
    if (!selectedService || !documentType) return;

    setLoadingPricing(true);
    try {
      const { data, error } = await supabase.functions.invoke('calculate-legal-fees', {
        body: {
          service_type: selectedService,
          document_type: documentType,
          document_count: uploadedFiles.length || 1
        }
      });

      if (error) throw error;

      if (data?.success && data?.pricing) {
        // Update pricing tiers with dynamic data
        const updatedTiers: PricingTier[] = data.pricing.map((p: any) => ({
          id: p.tier,
          name: p.name,
          price: p.total_price,
          description: p.description,
          features: p.features
        }));
        setPricingTiers(updatedTiers);
      }
    } catch (error: any) {
      console.error('Error fetching dynamic pricing:', error);
      toast({
        title: "Pricing Info",
        description: "Using default pricing. Dynamic pricing temporarily unavailable.",
        variant: "default"
      });
    } finally {
      setLoadingPricing(false);
    }
  };

  // Fetch pricing when service and document type change
  useEffect(() => {
    if (selectedService && documentType) {
      fetchDynamicPricing();
    }
  }, [selectedService, documentType, uploadedFiles.length]);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    const validFiles = files.filter(file => {
      const isValidType = file.type === 'application/pdf' || file.type.startsWith('image/');
      const isValidSize = file.size <= 10 * 1024 * 1024; // 10MB
      return isValidType && isValidSize;
    });

    if (validFiles.length !== files.length) {
      toast({
        title: "Invalid Files",
        description: "Please upload only PDF or image files under 10MB",
        variant: "destructive"
      });
    }

    setUploadedFiles(prev => [...prev, ...validFiles].slice(0, 5)); // Max 5 files
  };

  const removeFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmitRequest = async () => {
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please log in to submit a legal services request",
        variant: "destructive"
      });
      return;
    }

    if (!selectedService || !selectedTier || !documentType || uploadedFiles.length === 0) {
      toast({
        title: "Incomplete Form",
        description: "Please fill all fields and upload at least one document",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);
    try {
      const selectedTierData = pricingTiers.find(t => t.id === selectedTier);
      const documentUrls: string[] = [];

      // Upload files to Supabase Storage
      for (const file of uploadedFiles) {
        const fileName = `legal-docs/${user.id}/${Date.now()}-${file.name}`;
        const { error: uploadError } = await supabase.storage
          .from('documents')
          .upload(fileName, file);

        if (uploadError) throw uploadError;
        documentUrls.push(fileName);
      }

      // Create legal services request
      const { error } = await supabase
        .from('legal_services_requests')
        .insert({
          user_id: user.id,
          service_type: selectedService as 'document_preparation' | 'document_verification',
          pricing_tier: selectedTier as 'basic' | 'standard' | 'premium',
          pricing_amount: selectedTierData?.price || 0,
          document_type: documentType,
          documents_uploaded: documentUrls
        });

      if (error) throw error;

      toast({
        title: "Request Submitted",
        description: "Your legal services request has been submitted successfully. You will receive a confirmation email shortly.",
        variant: "default"
      });

      // Reset form
      setSelectedService('');
      setSelectedTier('');
      setDocumentType('');
      setUploadedFiles([]);

    } catch (error: any) {
      console.error('Error submitting request:', error);
      toast({
        title: "Submission Failed", 
        description: error.message || "Failed to submit request. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="flex items-center justify-center mb-4">
          <Scale className="w-12 h-12 text-primary mr-3" />
          <h1 className="text-3xl font-bold text-foreground">Legal Services</h1>
        </div>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Professional legal document preparation and verification services. 
          Secure, reliable, and handled by qualified legal experts.
        </p>
      </div>

      {/* Service Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            Choose Service Type
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-4">
            {legalServices.map((service) => (
              <Card 
                key={service.id}
                className={`cursor-pointer transition-all border-2 ${
                  selectedService === service.type 
                    ? 'border-primary bg-primary/5' 
                    : 'border-border hover:border-primary/50'
                }`}
                onClick={() => setSelectedService(service.type)}
              >
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 mb-3">
                    <service.icon className="w-8 h-8 text-primary" />
                    <h3 className="font-semibold text-lg">{service.title}</h3>
                  </div>
                  <p className="text-muted-foreground">{service.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Document Type Selection */}
      {selectedService && (
        <Card>
          <CardHeader>
            <CardTitle>Select Document Type</CardTitle>
          </CardHeader>
          <CardContent>
            <Select value={documentType} onValueChange={setDocumentType}>
              <SelectTrigger>
                <SelectValue placeholder="Choose document type..." />
              </SelectTrigger>
              <SelectContent>
                {documentTypes[selectedService as keyof typeof documentTypes]?.map((type) => (
                  <SelectItem key={type} value={type}>{type}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>
      )}

      {/* Pricing Tiers */}
      {selectedService && documentType && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Choose Pricing Tier</span>
              {loadingPricing && (
                <Badge variant="outline" className="animate-pulse">
                  Loading pricing...
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-4">
              {pricingTiers.map((tier) => (
                <Card
                  key={tier.id}
                  className={`cursor-pointer transition-all border-2 ${
                    selectedTier === tier.id
                      ? 'border-primary bg-primary/5'
                      : 'border-border hover:border-primary/50'
                  }`}
                  onClick={() => setSelectedTier(tier.id)}
                >
                  <CardContent className="p-6">
                    <div className="text-center mb-4">
                      <h3 className="font-bold text-lg">{tier.name}</h3>
                      <div className="text-2xl font-bold text-primary mb-2">
                        ₦{tier.price.toLocaleString()}
                      </div>
                      <p className="text-sm text-muted-foreground">{tier.description}</p>
                    </div>
                    <ul className="space-y-2">
                      {tier.features.map((feature, index) => (
                        <li key={index} className="flex items-center text-sm">
                          <CheckCircle className="w-4 h-4 text-success mr-2 flex-shrink-0" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* File Upload */}
      {selectedTier && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="w-5 h-5" />
              Upload Documents
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
                <Upload className="w-8 h-8 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground mb-3">
                  Upload your documents (PDF or Images, max 10MB each)
                </p>
                <Input
                  type="file"
                  multiple
                  accept=".pdf,image/*"
                  onChange={handleFileUpload}
                  className="max-w-xs mx-auto"
                />
              </div>

              {uploadedFiles.length > 0 && (
                <div className="space-y-2">
                  <h4 className="font-medium">Uploaded Files:</h4>
                  {uploadedFiles.map((file, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4" />
                        <span className="text-sm">{file.name}</span>
                        <Badge variant="outline">
                          {(file.size / 1024 / 1024).toFixed(2)} MB
                        </Badge>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeFile(index)}
                      >
                        Remove
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Submit Section */}
      {selectedTier && uploadedFiles.length > 0 && (
        <Card>
          <CardContent className="p-6">
            <Alert className="mb-4">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                By submitting this request, you agree to pay ₦{pricingTiers.find(t => t.id === selectedTier)?.price.toLocaleString()} 
                for the selected {pricingTiers.find(t => t.id === selectedTier)?.name} tier service.
                Payment will be processed after submission.
              </AlertDescription>
            </Alert>

            <div className="flex gap-4 justify-center">
              <Button
                onClick={handleSubmitRequest}
                disabled={loading}
                size="lg"
                className="min-w-[200px]"
              >
                {loading ? (
                  "Submitting..."
                ) : (
                  <>
                    <CreditCard className="w-4 h-4 mr-2" />
                    Submit & Pay ₦{pricingTiers.find(t => t.id === selectedTier)?.price.toLocaleString()}
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};