import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, MapPin, Home, Bed, Bath, DollarSign, Users } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

interface DuplicateProperty {
  property_id: string;
  similarity_score: number;
  detection_method: string;
  agent_id: string;
  agent_name: string;
  agent_email: string;
  property: {
    id: string;
    title: string;
    location: string;
    price: number;
    property_type: string;
    bedrooms: number;
    bathrooms: number;
    images: string[];
    availability: string;
  } | null;
}

interface DuplicatePropertyDialogProps {
  open: boolean;
  onClose: () => void;
  duplicates: DuplicateProperty[];
  onContinueAnyway: () => void;
  onCreateCobrokingRequest: (duplicate: DuplicateProperty) => void;
}

export function DuplicatePropertyDialog({
  open,
  onClose,
  duplicates,
  onContinueAnyway,
  onCreateCobrokingRequest,
}: DuplicatePropertyDialogProps) {
  const highestMatch = duplicates.length > 0 
    ? duplicates.reduce((prev, current) => 
        prev.similarity_score > current.similarity_score ? prev : current
      )
    : null;

  const getSimilarityColor = (score: number) => {
    if (score >= 90) return 'destructive';
    if (score >= 75) return 'secondary';
    return 'outline';
  };

  const getDetectionMethodLabel = (method: string) => {
    switch (method) {
      case 'address': return 'Exact Address Match';
      case 'gps': return 'Location Proximity';
      case 'combined': return 'Multiple Factors';
      default: return 'System Detected';
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-6 w-6 text-destructive" />
            <DialogTitle className="text-xl">Potential Duplicate Property Detected</DialogTitle>
          </div>
          <DialogDescription className="text-base">
            We found {duplicates.length} similar propert{duplicates.length === 1 ? 'y' : 'ies'} already listed. 
            Consider co-broking to collaborate with the existing agent{duplicates.length > 1 ? 's' : ''}.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {duplicates.map((duplicate, index) => (
            <Card key={duplicate.property_id} className="border-2">
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant={getSimilarityColor(duplicate.similarity_score)}>
                        {duplicate.similarity_score}% Match
                      </Badge>
                      <Badge variant="outline">
                        {getDetectionMethodLabel(duplicate.detection_method)}
                      </Badge>
                    </div>
                    
                    {duplicate.property ? (
                      <>
                        <h3 className="font-semibold text-lg mb-2">{duplicate.property.title}</h3>
                        
                        <div className="grid grid-cols-2 gap-3 text-sm mb-3">
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <MapPin className="h-4 w-4" />
                            <span>{duplicate.property.location}</span>
                          </div>
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Home className="h-4 w-4" />
                            <span>{duplicate.property.property_type}</span>
                          </div>
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Bed className="h-4 w-4" />
                            <span>{duplicate.property.bedrooms} Bedrooms</span>
                          </div>
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Bath className="h-4 w-4" />
                            <span>{duplicate.property.bathrooms} Bathrooms</span>
                          </div>
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <DollarSign className="h-4 w-4" />
                            <span>₦{duplicate.property.price.toLocaleString()}</span>
                          </div>
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Badge variant="secondary">{duplicate.property.availability}</Badge>
                          </div>
                        </div>

                        {duplicate.property.images && duplicate.property.images.length > 0 && (
                          <div className="flex gap-2 mb-3">
                            {duplicate.property.images.slice(0, 3).map((img, idx) => (
                              <img
                                key={idx}
                                src={img}
                                alt={`Property ${idx + 1}`}
                                className="h-20 w-20 object-cover rounded"
                              />
                            ))}
                            {duplicate.property.images.length > 3 && (
                              <div className="h-20 w-20 bg-muted rounded flex items-center justify-center text-sm text-muted-foreground">
                                +{duplicate.property.images.length - 3}
                              </div>
                            )}
                          </div>
                        )}
                      </>
                    ) : (
                      <p className="text-sm text-muted-foreground">Property details not available</p>
                    )}

                    <div className="flex items-center gap-2 pt-2 border-t">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-medium">Listed by: {duplicate.agent_name}</span>
                      <span className="text-sm text-muted-foreground">({duplicate.agent_email})</span>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2 mt-3">
                  <Button
                    onClick={() => onCreateCobrokingRequest(duplicate)}
                    className="flex-1"
                    variant="default"
                  >
                    Submit Co-broking Request
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <DialogFooter className="flex-col sm:flex-row gap-2">
          <Button
            onClick={onContinueAnyway}
            variant="outline"
            className="w-full sm:w-auto"
          >
            This is Different - Continue Anyway
          </Button>
          <Button
            onClick={onClose}
            variant="secondary"
            className="w-full sm:w-auto"
          >
            Cancel Submission
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
