import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Flag, AlertTriangle } from 'lucide-react';
import { usePropertyStatus } from '@/hooks/usePropertyStatus';
import { useCustomAuth } from '@/hooks/useCustomAuth';

interface ReportPropertyModalProps {
  propertyId: string;
  propertyTitle: string;
  trigger?: React.ReactNode;
}

export const ReportPropertyModal = ({ propertyId, propertyTitle, trigger }: ReportPropertyModalProps) => {
  const { user } = useCustomAuth();
  const { createReport } = usePropertyStatus();
  const [open, setOpen] = useState(false);
  const [reportType, setReportType] = useState<'unavailable' | 'wrong_price' | 'wrong_details' | 'rented' | 'sold'>('unavailable');
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);

  const reportTypes = [
    {
      id: 'unavailable' as const,
      label: 'Property is no longer available',
      description: 'Property has been taken off the market or is not accepting viewings'
    },
    {
      id: 'rented' as const,
      label: 'Property has been rented',
      description: 'This property is already rented to someone else'
    },
    {
      id: 'sold' as const,
      label: 'Property has been sold',
      description: 'This property has been sold and is no longer available'
    },
    {
      id: 'wrong_price' as const,
      label: 'Incorrect pricing information',
      description: 'The listed price does not match the actual asking price'
    },
    {
      id: 'wrong_details' as const,
      label: 'Incorrect property details',
      description: 'Property description, amenities, or specifications are inaccurate'
    }
  ];

  const handleSubmit = async () => {
    if (!user) {
      alert('Please log in to report a property');
      return;
    }

    setLoading(true);
    try {
      await createReport(propertyId, reportType, reason);
      setOpen(false);
      setReason('');
      setReportType('unavailable');
    } catch (error) {
      console.error('Error submitting report:', error);
    } finally {
      setLoading(false);
    }
  };

  const defaultTrigger = (
    <Button variant="outline" size="sm" className="text-orange-600 border-orange-300 hover:bg-orange-50">
      <Flag className="h-4 w-4 mr-2" />
      Report Issue
    </Button>
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || defaultTrigger}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-orange-500" />
            Report Property Issue
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              You're reporting an issue with: <strong>{propertyTitle}</strong>
            </AlertDescription>
          </Alert>

          <div>
            <Label className="text-base font-medium">What's the issue?</Label>
            <RadioGroup value={reportType} onValueChange={(value: any) => setReportType(value)} className="mt-3">
              {reportTypes.map((type) => (
                <div key={type.id} className="flex items-start space-x-3">
                  <RadioGroupItem value={type.id} id={type.id} className="mt-1" />
                  <div className="space-y-1">
                    <Label 
                      htmlFor={type.id} 
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                    >
                      {type.label}
                    </Label>
                    <p className="text-xs text-muted-foreground">{type.description}</p>
                  </div>
                </div>
              ))}
            </RadioGroup>
          </div>

          <div>
            <Label htmlFor="reason">Additional Details (Optional)</Label>
            <Textarea
              id="reason"
              placeholder="Please provide any additional information that might help us verify this issue..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="mt-1"
              rows={3}
            />
          </div>

          <Alert>
            <AlertDescription className="text-xs">
              Your report will be reviewed by our team. False reports may result in account restrictions.
            </AlertDescription>
          </Alert>

          <div className="flex gap-2 pt-2">
            <Button variant="outline" onClick={() => setOpen(false)} className="flex-1">
              Cancel
            </Button>
            <Button onClick={handleSubmit} disabled={loading} className="flex-1">
              {loading ? 'Submitting...' : 'Submit Report'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};