import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { KycTier } from '@/hooks/useKycTiers';

interface DocumentFile {
  id: string;
  file: File;
  type: string;
  preview?: string;
  uploaded?: boolean;
  uploading?: boolean;
}

interface UseDocumentUploadReturn {
  documents: DocumentFile[];
  uploading: boolean;
  addDocument: (file: File, type: string) => void;
  removeDocument: (id: string) => void;
  uploadDocuments: (userId: string) => Promise<boolean>;
  getRequiredDocuments: (role: string) => { type: string; label: string; required: boolean }[];
}

export const useDocumentUpload = (): UseDocumentUploadReturn => {
  const [documents, setDocuments] = useState<DocumentFile[]>([]);
  const [uploading, setUploading] = useState(false);
  const { toast } = useToast();

  const getRequiredDocuments = (role: string) => {
    switch (role) {
      case 'agent':
      case 'developer':
        return [
          { type: 'nin_slip', label: 'Government ID (NIN, Driver\'s License, Passport)', required: true },
          { type: 'cac_certificate', label: 'CAC Certificate / Business Registration (Optional)', required: false }
        ];
      case 'vendor':
        return [
          { type: 'cac_certificate', label: 'CAC Certificate / Business Permit', required: true },
          { type: 'business_permit', label: 'Business Permit', required: false },
          { type: 'logo', label: 'Store/Brand Logo', required: false }
        ];
      case 'logistics_provider':
        return [
          { type: 'cac_certificate', label: 'CAC Certificate / Logistics License', required: true },
          { type: 'vehicle_papers', label: 'Vehicle Papers', required: true }
        ];
      default:
        return [];
    }
  };

  const addDocument = (file: File, type: string) => {
    // Validate file size (10MB max)
    if (file.size > 10 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Please select a file smaller than 10MB",
        variant: "destructive"
      });
      return;
    }

    // Validate file type
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];
    if (!allowedTypes.includes(file.type)) {
      toast({
        title: "Invalid file type",
        description: "Please select a PDF, JPG, or PNG file",
        variant: "destructive"
      });
      return;
    }

    // Remove existing document of same type
    setDocuments(prev => prev.filter(doc => doc.type !== type));

    // Create preview for images
    let preview: string | undefined;
    if (file.type.startsWith('image/')) {
      preview = URL.createObjectURL(file);
    }

    const newDocument: DocumentFile = {
      id: `${type}_${Date.now()}`,
      file,
      type,
      preview,
      uploaded: false,
      uploading: false
    };

    setDocuments(prev => [...prev, newDocument]);

    toast({
      title: "Document added",
      description: `${file.name} has been selected for upload`,
    });
  };

  const removeDocument = (id: string) => {
    setDocuments(prev => {
      const doc = prev.find(d => d.id === id);
      if (doc?.preview) {
        URL.revokeObjectURL(doc.preview);
      }
      return prev.filter(d => d.id !== id);
    });
  };

  const uploadDocuments = async (userId: string): Promise<boolean> => {
    if (documents.length === 0) {
      // For signup flow, we might not have documents yet - that's okay
      return true;
    }

    setUploading(true);
    let allUploaded = true;

    try {
      for (const doc of documents) {
        setDocuments(prev => 
          prev.map(d => d.id === doc.id ? { ...d, uploading: true } : d)
        );

        // Create unique file path
        const fileExt = doc.file.name.split('.').pop();
        const fileName = `${doc.type}_${Date.now()}.${fileExt}`;
        const filePath = `${userId}/${fileName}`;

        // Upload to Supabase Storage
        const { error: uploadError } = await supabase.storage
          .from('user-documents')
          .upload(filePath, doc.file, {
            cacheControl: '3600',
            upsert: false
          });

        if (uploadError) {
          console.error('Upload error:', uploadError);
          toast({
            title: "Upload failed",
            description: `Failed to upload ${doc.file.name}`,
            variant: "destructive"
          });
          allUploaded = false;
          continue;
        }

        // Save document record to database
        const { error: dbError } = await supabase
          .from('user_documents')
          .insert({
            user_id: userId,
            document_type: doc.type,
            document_purpose: 'kyc_verification', // Add purpose for better tracking
            file_name: doc.file.name,
            file_path: filePath,
            file_size: doc.file.size,
            file_type: doc.file.type,
            upload_status: 'uploaded'
          });

        if (dbError) {
          console.error('Database error:', dbError);
          // Try to delete the uploaded file since we couldn't save the record
          await supabase.storage
            .from('user-documents')
            .remove([filePath]);
          
          toast({
            title: "Upload failed",
            description: `Failed to save document record for ${doc.file.name}`,
            variant: "destructive"
          });
          allUploaded = false;
          continue;
        }

        setDocuments(prev => 
          prev.map(d => d.id === doc.id ? { ...d, uploading: false, uploaded: true } : d)
        );
      }

      if (allUploaded && documents.length > 0) {
        // Update user verification status based on documents uploaded
        const hasRequiredDocs = documents.some(doc => doc.type === 'nin_slip');
        const hasCacDocs = documents.some(doc => doc.type === 'cac_certificate');
        
        let newTier: KycTier = 'tier_1_basic';
        let verificationStatus = 'documents_submitted';
        
        if (hasCacDocs) {
          newTier = 'tier_2_business_lite';
          verificationStatus = 'under_review';
        }

        await supabase
          .from('users')
          .update({
            kyc_tier: newTier,
            verification_status: verificationStatus,
            updated_at: new Date().toISOString()
          })
          .eq('id', userId);

        // Also update user_verification_status table if it exists
        await supabase
          .from('user_verification_status')
          .upsert({
            user_id: userId,
            verification_status: verificationStatus,
            documents_submitted_at: new Date().toISOString()
          }, {
            onConflict: 'user_id'
          });

        toast({
          title: "Documents uploaded successfully",
          description: hasRequiredDocs 
            ? "Your basic documents are uploaded. You're ready to start with Tier 1 access!"
            : "Documents uploaded. Your account will be reviewed by our admin team.",
        });
      }

    } catch (error) {
      console.error('Upload process error:', error);
      toast({
        title: "Upload failed",
        description: "An unexpected error occurred during upload",
        variant: "destructive"
      });
      allUploaded = false;
    } finally {
      setUploading(false);
    }

    return allUploaded;
  };

  return {
    documents,
    uploading,
    addDocument,
    removeDocument,
    uploadDocuments,
    getRequiredDocuments
  };
};