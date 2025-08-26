import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { Upload, FileText, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface LogisticsDocumentUploadProps {
  onUpload: (documentType: string, file: File, targetTier: number) => Promise<boolean>;
  uploading: boolean;
  requiredDocuments: string[];
  targetTier: number;
  children: React.ReactNode;
}

const DOCUMENT_TYPES = {
  government_id: {
    label: 'Government ID',
    description: 'NIN, Driver\'s License, Voter\'s Card, or Passport',
    acceptedFormats: 'JPG, PNG, PDF (max 5MB)'
  },
  address_proof: {
    label: 'Address Proof',
    description: 'Utility bill, bank statement, or tenancy agreement',
    acceptedFormats: 'JPG, PNG, PDF (max 5MB)'
  },
  vehicle_papers: {
    label: 'Vehicle Papers',
    description: 'Vehicle ownership and road worthiness certificate',
    acceptedFormats: 'JPG, PNG, PDF (max 5MB)'
  },
  drivers_license: {
    label: 'Driver\'s License',
    description: 'Valid driver\'s license',
    acceptedFormats: 'JPG, PNG, PDF (max 5MB)'
  },
  cac_certificate: {
    label: 'CAC Certificate',
    description: 'Business registration certificate',
    acceptedFormats: 'JPG, PNG, PDF (max 5MB)'
  },
  tin_certificate: {
    label: 'TIN Certificate',
    description: 'Tax identification number certificate',
    acceptedFormats: 'JPG, PNG, PDF (max 5MB)'
  },
  insurance_certificate: {
    label: 'Insurance Certificate',
    description: 'Vehicle or business insurance certificate',
    acceptedFormats: 'JPG, PNG, PDF (max 5MB)'
  }
};

export function LogisticsDocumentUpload({
  onUpload,
  uploading,
  requiredDocuments,
  targetTier,
  children
}: LogisticsDocumentUploadProps) {
  const [open, setOpen] = useState(false);
  const [selectedDocumentType, setSelectedDocumentType] = useState<string>('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const { toast } = useToast();

  const handleFileSelect = (file: File) => {
    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Please select a file smaller than 5MB",
        variant: "destructive"
      });
      return;
    }

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/png', 'application/pdf'];
    if (!allowedTypes.includes(file.type)) {
      toast({
        title: "Invalid file type",
        description: "Please select a JPG, PNG, or PDF file",
        variant: "destructive"
      });
      return;
    }

    setSelectedFile(file);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelect(e.target.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!selectedDocumentType || !selectedFile) {
      toast({
        title: "Missing information",
        description: "Please select both document type and file",
        variant: "destructive"
      });
      return;
    }

    const success = await onUpload(selectedDocumentType, selectedFile, targetTier);
    if (success) {
      setSelectedDocumentType('');
      setSelectedFile(null);
      setOpen(false);
    }
  };

  const resetForm = () => {
    setSelectedDocumentType('');
    setSelectedFile(null);
  };

  return (
    <Dialog open={open} onOpenChange={(newOpen) => {
      setOpen(newOpen);
      if (!newOpen) resetForm();
    }}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Upload Document for Tier {targetTier}</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Document Type Selection */}
          <div className="space-y-2">
            <Label htmlFor="document-type">Document Type</Label>
            <Select value={selectedDocumentType} onValueChange={setSelectedDocumentType}>
              <SelectTrigger>
                <SelectValue placeholder="Select document type" />
              </SelectTrigger>
              <SelectContent>
                {requiredDocuments.map((docType) => {
                  const config = DOCUMENT_TYPES[docType as keyof typeof DOCUMENT_TYPES];
                  return (
                    <SelectItem key={docType} value={docType}>
                      {config?.label || docType}
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
            
            {selectedDocumentType && (
              <div className="text-sm text-muted-foreground">
                {DOCUMENT_TYPES[selectedDocumentType as keyof typeof DOCUMENT_TYPES]?.description}
              </div>
            )}
          </div>

          {/* File Upload Area */}
          <div className="space-y-2">
            <Label>Upload File</Label>
            <Card 
              className={`border-2 border-dashed transition-colors ${
                dragActive ? 'border-primary bg-primary/5' : 'border-muted-foreground/25'
              }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              <CardContent className="p-6">
                {selectedFile ? (
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <FileText className="h-8 w-8 text-muted-foreground" />
                      <div>
                        <div className="font-medium">{selectedFile.name}</div>
                        <div className="text-sm text-muted-foreground">
                          {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                        </div>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setSelectedFile(null)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ) : (
                  <div className="text-center">
                    <Upload className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <div className="space-y-2">
                      <div className="text-lg font-medium">Drop your file here</div>
                      <div className="text-sm text-muted-foreground">
                        or click to browse files
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {selectedDocumentType && DOCUMENT_TYPES[selectedDocumentType as keyof typeof DOCUMENT_TYPES]?.acceptedFormats}
                      </div>
                    </div>
                    <input
                      type="file"
                      accept=".jpg,.jpeg,.png,.pdf"
                      onChange={handleFileInput}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button
              variant="outline" 
              onClick={() => setOpen(false)}
              disabled={uploading}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={handleUpload}
              disabled={!selectedDocumentType || !selectedFile || uploading}
              className="flex-1"
            >
              {uploading ? 'Uploading...' : 'Upload Document'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}