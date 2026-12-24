import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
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
  Quote,
  Wallet
} from 'lucide-react';

interface ServiceOption {
  id: string;
  title: string;
  description: string;
  price: number | null;
  isCustom: boolean;
  features: string[];
}

interface ServiceType {
  id: 'document_verification' | 'document_preparation';
  title: string;
  description: string;
  icon: any;
  options: ServiceOption[];
}

const serviceTypes: ServiceType[] = [
  {
    id: 'document_verification',
    title: 'Document Verification',
    description: 'Verify the authenticity and validity of legal documents',
    icon: Shield,
    options: [
      {
        id: 'single_verification',
        title: 'Single Document',
        description: 'Verify one document',
        price: 25000,
        isCustom: false,
        features: [
          'Single document verification',
          'Authenticity check',
          '48-hour turnaround',
          'Digital verification certificate'
        ]
      },
      {
        id: 'multiple_verification',
        title: 'Multiple Documents',
        description: 'Up to 3 documents',
        price: 50000,
        isCustom: false,
        features: [
          'Up to 3 documents',
          'Comprehensive verification',
          'Cross-reference checks',
          '24-hour turnaround',
          'Detailed verification report'
        ]
      },
      {
        id: 'custom_verification',
        title: 'More than 3 Documents',
        description: 'Custom quote for bulk verification',
        price: null,
        isCustom: true,
        features: [
          'Unlimited documents',
          'Bulk pricing discount',
          'Priority processing',
          'Dedicated legal advisor',
          'Custom turnaround time'
        ]
      }
    ]
  },
  {
    id: 'document_preparation',
    title: 'Document Preparation',
    description: 'Professional legal document drafting and preparation',
    icon: FileText,
    options: [
      {
        id: 'single_preparation',
        title: 'Single Document',
        description: 'Prepare one document',
        price: 50000,
        isCustom: false,
        features: [
          'Single document preparation',
          'Legal compliance review',
          'Notarization support',
          '72-hour delivery'
        ]
      },
      {
        id: 'multiple_preparation',
        title: 'Multiple Documents',
        description: 'Up to 3 documents',
        price: 100000,
        isCustom: false,
        features: [
          'Up to 3 documents',
          'Comprehensive legal drafting',
          'Cross-document consistency',
          '48-hour delivery',
          'Revision included'
        ]
      },
      {
        id: 'custom_preparation',
        title: 'More than 3 Documents',
        description: 'Custom quote for bulk preparation',
        price: null,
        isCustom: true,
        features: [
          'Unlimited documents',
          'Complex legal structures',
          'Expedited processing',
          'Multiple revisions',
          'Legal consultation included'
        ]
      }
    ]
  }
];

const documentTypes = {
  document_verification: [
    'Deed of Assignment',
    'Certificate of Occupancy (C of O)',
    'Survey Plan',
    'Building Plan',
    'Purchase Receipt',
    'Title Document'
  ],
  document_preparation: [
    'Tenancy Agreement',
    'Deed of Assignment',
    'Purchase Agreement',
    'Lease Agreement',
    'Power of Attorney',
    'Property Development Agreement'
  ]
};

export const ModernLegalServicesHub = () => {
  const [selectedServiceType, setSelectedServiceType] = useState<string>('');
  const [selectedOption, setSelectedOption] = useState<string>('');
  const [documentType, setDocumentType] = useState<string>('');
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [customQuoteDetails, setCustomQuoteDetails] = useState('');
  const [loading, setLoading] = useState(false);
  const [showCustomQuoteForm, setShowCustomQuoteForm] = useState(false);
  
  const { user } = useCustomAuth();
  const { toast } = useToast();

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

    setUploadedFiles(prev => [...prev, ...validFiles]);
  };

  const removeFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleStandardRequest = async () => {
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please log in to submit a request",
        variant: "destructive"
      });
      return;
    }

    if (!selectedServiceType || !selectedOption || !documentType || uploadedFiles.length === 0) {
      toast({
        title: "Incomplete Form",
        description: "Please fill all fields and upload documents",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);
    try {
      const serviceType = serviceTypes.find(s => s.id === selectedServiceType);
      const option = serviceType?.options.find(o => o.id === selectedOption);
      
      if (!option || option.isCustom) {
        throw new Error('Invalid option selected');
      }

      // Upload files to Supabase Storage
      const documentUrls: string[] = [];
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
          service_type: selectedServiceType as 'document_preparation' | 'document_verification',
          pricing_tier: selectedOption,
          pricing_amount: option.price,
          document_type: documentType,
          documents_uploaded: documentUrls,
          status: 'pending_payment'
        });

      if (error) throw error;

      toast({
        title: "Request Submitted",
        description: `Your ${serviceType?.title.toLowerCase()} request has been submitted. Amount: ₦${option.price?.toLocaleString()}`,
        variant: "default"
      });

      // Reset form
      setSelectedServiceType('');
      setSelectedOption('');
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

  const handleCustomQuoteRequest = async () => {
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please log in to submit a request",
        variant: "destructive"
      });
      return;
    }

    if (!selectedServiceType || !customQuoteDetails.trim() || uploadedFiles.length === 0) {
      toast({
        title: "Incomplete Form",
        description: "Please provide details and upload documents for custom quote",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);
    try {
      // Upload files to Supabase Storage
      const documentUrls: string[] = [];
      for (const file of uploadedFiles) {
        const fileName = `legal-docs/${user.id}/${Date.now()}-${file.name}`;
        const { error: uploadError } = await supabase.storage
          .from('documents')
          .upload(fileName, file);

        if (uploadError) throw uploadError;
        documentUrls.push(fileName);
      }

      // Create custom quote request
      const { error } = await supabase
        .from('legal_services_requests')
        .insert({
          user_id: user.id,
          service_type: selectedServiceType as 'document_preparation' | 'document_verification',
          pricing_tier: 'custom_quote',
          pricing_amount: 0,
          document_type: 'Custom Request',
          documents_uploaded: documentUrls,
          status: 'pending_custom_quote',
          custom_quote_reason: customQuoteDetails,
          is_custom_quote: true
        });

      if (error) throw error;

      toast({
        title: "Custom Quote Requested",
        description: "Your custom quote request has been submitted. Our team will review and respond within 24 hours.",
        variant: "default"
      });

      // Reset form
      setSelectedServiceType('');
      setSelectedOption('');
      setCustomQuoteDetails('');
      setUploadedFiles([]);
      setShowCustomQuoteForm(false);

    } catch (error: any) {
      console.error('Error submitting custom quote:', error);
      toast({
        title: "Submission Failed", 
        description: error.message || "Failed to submit custom quote request.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const selectedService = serviceTypes.find(s => s.id === selectedServiceType);
  const selectedServiceOption = selectedService?.options.find(o => o.id === selectedOption);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <div className="flex items-center justify-center mb-4">
          <Scale className="w-12 h-12 text-primary mr-3" />
          <h1 className="text-3xl font-bold">Legal Services</h1>
        </div>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Professional legal document services with transparent pricing and fast turnaround times.
        </p>
      </div>

      {/* Service Type Selection */}
      <div className="grid gap-6">
        {serviceTypes.map((service) => (
          <Card key={service.id} className="overflow-hidden">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-3">
                <service.icon className="w-6 h-6 text-primary" />
                {service.title}
              </CardTitle>
              <p className="text-muted-foreground">{service.description}</p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-3 gap-4">
                {service.options.map((option) => (
                  <Card 
                    key={option.id}
                    className={`cursor-pointer transition-all border-2 ${
                      selectedServiceType === service.id && selectedOption === option.id
                        ? 'border-primary bg-primary/5' 
                        : 'border-border hover:border-primary/30'
                    }`}
                    onClick={() => {
                      setSelectedServiceType(service.id);
                      setSelectedOption(option.id);
                      setShowCustomQuoteForm(option.isCustom);
                    }}
                  >
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg">{option.title}</CardTitle>
                      <p className="text-sm text-muted-foreground">{option.description}</p>
                    </CardHeader>
                    <CardContent className="pb-3">
                      <ul className="space-y-1 text-sm">
                        {option.features.map((feature, index) => (
                          <li key={index} className="flex items-center gap-2">
                            <CheckCircle className="w-3 h-3 text-emerald-500 flex-shrink-0" />
                            {feature}
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                    <CardFooter className="pt-3 border-t">
                      {option.isCustom ? (
                        <Button variant="outline" className="w-full" size="sm">
                          <Quote className="w-4 h-4 mr-2" />
                          Request Custom Quote
                        </Button>
                      ) : (
                        <div className="w-full text-center">
                          <div className="text-2xl font-bold text-primary">
                            ₦{option.price?.toLocaleString()}
                          </div>
                          <p className="text-xs text-muted-foreground">Fixed Price</p>
                        </div>
                      )}
                    </CardFooter>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Document Type Selection */}
      {selectedServiceType && selectedOption && !showCustomQuoteForm && (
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
                {documentTypes[selectedServiceType as keyof typeof documentTypes]?.map((type) => (
                  <SelectItem key={type} value={type}>{type}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>
      )}

      {/* Custom Quote Form */}
      {showCustomQuoteForm && selectedServiceType && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Quote className="w-5 h-5" />
              Custom Quote Request
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="quote-details">Request Details</Label>
              <Textarea
                id="quote-details"
                placeholder="Please describe your requirements, number of documents, complexity, and any special needs..."
                value={customQuoteDetails}
                onChange={(e) => setCustomQuoteDetails(e.target.value)}
                rows={4}
              />
            </div>
          </CardContent>
        </Card>
      )}

      {/* File Upload */}
      {selectedOption && (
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
                  <h4 className="font-medium">Uploaded Files ({uploadedFiles.length}):</h4>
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
      {selectedOption && uploadedFiles.length > 0 && (
        <Card>
          <CardContent className="p-6">
            {!showCustomQuoteForm ? (
              <>
                <Alert className="mb-4">
                  <Wallet className="h-4 w-4" />
                  <AlertDescription>
                    Service: {selectedService?.title} - {selectedServiceOption?.title}<br/>
                    Amount: ₦{selectedServiceOption?.price?.toLocaleString()}<br/>
                    Review the service details before proceeding.
                  </AlertDescription>
                </Alert>

                <div className="flex gap-4 justify-center">
                  <Button
                    onClick={handleStandardRequest}
                    disabled={loading}
                    size="lg"
                    className="min-w-[200px]"
                  >
                    {loading ? (
                      "Submitting..."
                    ) : (
                      <>
                        <CreditCard className="w-4 h-4 mr-2" />
                        Submit & Pay ₦{selectedServiceOption?.price?.toLocaleString()}
                      </>
                    )}
                  </Button>
                </div>
              </>
            ) : (
              <>
                <Alert className="mb-4">
                  <Quote className="h-4 w-4" />
                  <AlertDescription>
                    Custom quote request for {selectedService?.title.toLowerCase()}.<br/>
                    Our team will review your requirements and provide a detailed quote within 24 hours.
                  </AlertDescription>
                </Alert>

                <div className="flex gap-4 justify-center">
                  <Button
                    onClick={handleCustomQuoteRequest}
                    disabled={loading || !customQuoteDetails.trim()}
                    size="lg"
                    className="min-w-[200px]"
                  >
                    {loading ? (
                      "Submitting..."
                    ) : (
                      <>
                        <Quote className="w-4 h-4 mr-2" />
                        Request Custom Quote
                      </>
                    )}
                  </Button>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};