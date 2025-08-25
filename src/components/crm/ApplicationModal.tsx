import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Calendar, Users, TrendingUp } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useCustomAuth } from "@/hooks/useCustomAuth";

interface CobrokingRequest {
  id: string;
  title: string;
  description: string;
  location: string;
  property_type: string;
  listing_type: string;
  budget_min?: number;
  budget_max?: number;
  total_commission_amount: number;
  available_commission_percentage: number;
  posting_agent_commission_percentage: number;
  max_participants: number;
  current_participants_count: number;
  request_status: string;
  priority_level: string;
  auto_approval_enabled: boolean;
  expires_at: string;
  created_at: string;
  posting_agent_id: string;
  requirements_description?: string;
  preferred_agent_criteria?: string;
  tags?: string[];
}

interface ApplicationModalProps {
  open: boolean;
  onClose: () => void;
  request: CobrokingRequest | null;
  onSubmit: (data: any) => Promise<void>;
}

export const ApplicationModal = ({ open, onClose, request, onSubmit }: ApplicationModalProps) => {
  const { profile } = useCustomAuth();
  const { toast } = useToast();
  
  const [formData, setFormData] = useState({
    applicant_name: profile?.full_name || "",
    applicant_email: profile?.email || "",
    proposed_contribution: "",
    requested_commission_percentage: "",
    experience_description: ""
  });
  
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!request) return;

    // Validation
    if (!formData.proposed_contribution || !formData.requested_commission_percentage) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields",
        variant: "destructive"
      });
      return;
    }

    const requestedPercentage = parseFloat(formData.requested_commission_percentage);
    if (requestedPercentage > request.available_commission_percentage) {
      toast({
        title: "Validation Error",
        description: `Requested commission cannot exceed ${request.available_commission_percentage}%`,
        variant: "destructive"
      });
      return;
    }

    try {
      setLoading(true);
      
      const submissionData = {
        ...formData,
        requested_commission_percentage: requestedPercentage
      };

      await onSubmit(submissionData);
      
      // Reset form
      setFormData({
        applicant_name: profile?.full_name || "",
        applicant_email: profile?.email || "",
        proposed_contribution: "",
        requested_commission_percentage: "",
        experience_description: ""
      });
      
    } catch (error) {
      console.error('Error submitting application:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!request) return null;

  const formatBudget = (min?: number, max?: number) => {
    if (!min && !max) return 'Budget not specified';
    if (min && max) return `₦${min.toLocaleString()} - ₦${max.toLocaleString()}`;
    if (min) return `From ₦${min.toLocaleString()}`;
    if (max) return `Up to ₦${max.toLocaleString()}`;
    return 'Budget not specified';
  };

  const spotsRemaining = request.max_participants - request.current_participants_count;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Apply to Co-Broking Request</DialogTitle>
          <DialogDescription>
            Submit your application to join this co-broking opportunity
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Request Summary */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">{request.title}</CardTitle>
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  <span>{request.location}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Users className="h-3 w-3" />
                  <span>{spotsRemaining} spots remaining</span>
                </div>
              </div>
            </CardHeader>
            
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Property Type:</span>
                  <div className="font-medium capitalize">{request.property_type}</div>
                </div>
                <div>
                  <span className="text-muted-foreground">Listing Type:</span>
                  <div className="font-medium capitalize">{request.listing_type}</div>
                </div>
              </div>

              <div className="text-sm">
                <span className="text-muted-foreground">Budget:</span>
                <div className="font-medium">{formatBudget(request.budget_min, request.budget_max)}</div>
              </div>

              <div className="bg-primary/5 rounded-lg p-3">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Available Commission</span>
                  <div className="text-lg font-bold text-primary">
                    {request.available_commission_percentage}%
                  </div>
                </div>
                <div className="text-xs text-muted-foreground">
                  Total Pool: ₦{request.total_commission_amount.toLocaleString()}
                </div>
              </div>

              {request.auto_approval_enabled && (
                <Badge variant="default" className="text-xs w-fit">
                  <TrendingUp className="h-3 w-3 mr-1" />
                  Auto-Approval Enabled
                </Badge>
              )}
            </CardContent>
          </Card>

          {/* Requirements */}
          {(request.requirements_description || request.preferred_agent_criteria) && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Requirements & Preferences</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {request.requirements_description && (
                  <div>
                    <Label className="text-sm font-medium">Requirements:</Label>
                    <p className="text-sm text-muted-foreground mt-1">
                      {request.requirements_description}
                    </p>
                  </div>
                )}
                {request.preferred_agent_criteria && (
                  <div>
                    <Label className="text-sm font-medium">Preferred Agent Criteria:</Label>
                    <p className="text-sm text-muted-foreground mt-1">
                      {request.preferred_agent_criteria}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Application Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Your Application</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="applicant_name">Full Name *</Label>
                    <Input
                      id="applicant_name"
                      value={formData.applicant_name}
                      onChange={(e) => setFormData({...formData, applicant_name: e.target.value})}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="applicant_email">Email Address *</Label>
                    <Input
                      id="applicant_email"
                      type="email"
                      value={formData.applicant_email}
                      onChange={(e) => setFormData({...formData, applicant_email: e.target.value})}
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="requested_commission_percentage">Requested Commission % *</Label>
                  <Input
                    id="requested_commission_percentage"
                    type="number"
                    min="1"
                    max={request.available_commission_percentage}
                    value={formData.requested_commission_percentage}
                    onChange={(e) => setFormData({...formData, requested_commission_percentage: e.target.value})}
                    placeholder={`Max: ${request.available_commission_percentage}%`}
                    required
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Maximum available: {request.available_commission_percentage}%
                  </p>
                </div>

                <div>
                  <Label htmlFor="proposed_contribution">Your Proposed Contribution *</Label>
                  <Textarea
                    id="proposed_contribution"
                    value={formData.proposed_contribution}
                    onChange={(e) => setFormData({...formData, proposed_contribution: e.target.value})}
                    placeholder="Describe how you plan to contribute to this deal (e.g., buyer network, marketing expertise, local knowledge)..."
                    rows={3}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="experience_description">Relevant Experience (Optional)</Label>
                  <Textarea
                    id="experience_description"
                    value={formData.experience_description}
                    onChange={(e) => setFormData({...formData, experience_description: e.target.value})}
                    placeholder="Share any relevant experience or achievements that make you a good fit for this collaboration..."
                    rows={3}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Actions */}
            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? "Submitting..." : "Submit Application"}
              </Button>
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
};