import React, { useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Upload, X, FileText, Image, CheckCircle2, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DocumentFile {
  id: string;
  file: File;
  type: string;
  preview?: string;
  uploaded?: boolean;
  uploading?: boolean;
}

interface RequiredDocument {
  type: string;
  label: string;
  required: boolean;
}

interface DocumentUploadProps {
  documents: DocumentFile[];
  requiredDocuments: RequiredDocument[];
  uploading: boolean;
  onAddDocument: (file: File, type: string) => void;
  onRemoveDocument: (id: string) => void;
  className?: string;
}

export const DocumentUpload: React.FC<DocumentUploadProps> = ({
  documents,
  requiredDocuments,
  uploading,
  onAddDocument,
  onRemoveDocument,
  className
}) => {
  const handleDrop = useCallback((e: React.DragEvent, documentType: string) => {
    e.preventDefault();
    e.stopPropagation();
    
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      onAddDocument(files[0], documentType);
    }
  }, [onAddDocument]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>, documentType: string) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      onAddDocument(files[0], documentType);
    }
    // Reset input
    e.target.value = '';
  }, [onAddDocument]);

  const getDocumentStatus = (documentType: string) => {
    const doc = documents.find(d => d.type === documentType);
    if (!doc) return 'empty';
    if (doc.uploading) return 'uploading';
    if (doc.uploaded) return 'uploaded';
    return 'ready';
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  if (requiredDocuments.length === 0) {
    return null;
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Upload className="h-5 w-5" />
          Document Verification
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Upload the required documents for your account verification. 
          Supported formats: PDF, JPG, PNG (Max size: 10MB)
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        {requiredDocuments.map((reqDoc) => {
          const doc = documents.find(d => d.type === reqDoc.type);
          const status = getDocumentStatus(reqDoc.type);
          
          return (
            <div key={reqDoc.type} className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium flex items-center gap-2">
                  {reqDoc.label}
                  {reqDoc.required && (
                    <Badge variant="secondary" className="text-xs">Required</Badge>
                  )}
                </label>
                
                {status === 'uploaded' && (
                  <CheckCircle2 className="h-4 w-4 text-green-600" />
                )}
                {status === 'uploading' && (
                  <Clock className="h-4 w-4 text-blue-600 animate-spin" />
                )}
              </div>

              {!doc ? (
                <div
                  className={cn(
                    "border-2 border-dashed border-muted-foreground/25 rounded-lg p-6",
                    "hover:border-primary/50 transition-colors cursor-pointer",
                    "flex flex-col items-center justify-center text-center space-y-2"
                  )}
                  onDrop={(e) => handleDrop(e, reqDoc.type)}
                  onDragOver={handleDragOver}
                  onClick={() => document.getElementById(`file-${reqDoc.type}`)?.click()}
                >
                  <Upload className="h-8 w-8 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Drop file here or click to browse</p>
                    <p className="text-xs text-muted-foreground">
                      PDF, JPG, PNG up to 10MB
                    </p>
                  </div>
                  <input
                    id={`file-${reqDoc.type}`}
                    type="file"
                    className="hidden"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={(e) => handleFileInput(e, reqDoc.type)}
                    disabled={uploading}
                  />
                </div>
              ) : (
                <div className="border rounded-lg p-4 space-y-3">
                  <div className="flex items-start gap-3">
                    {doc.preview ? (
                      <img
                        src={doc.preview}
                        alt="Document preview"
                        className="h-12 w-12 object-cover rounded border"
                      />
                    ) : (
                      <div className="h-12 w-12 bg-muted rounded border flex items-center justify-center">
                        <FileText className="h-6 w-6 text-muted-foreground" />
                      </div>
                    )}
                    
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{doc.file.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatFileSize(doc.file.size)}
                      </p>
                      
                      {doc.uploading && (
                        <Progress value={50} className="mt-2 h-1" />
                      )}
                    </div>
                    
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onRemoveDocument(doc.id)}
                      disabled={uploading}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                  
                  {doc.uploaded && (
                    <div className="flex items-center gap-2 text-green-600">
                      <CheckCircle2 className="h-4 w-4" />
                      <span className="text-xs">Uploaded successfully</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {requiredDocuments.length > 0 && (
          <div className="pt-4 border-t">
            <div className="text-xs text-muted-foreground space-y-1">
              <p>• All required documents must be uploaded before account activation</p>
              <p>• Documents will be reviewed by our admin team within 24-48 hours</p>
              <p>• Ensure documents are clear and legible</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};