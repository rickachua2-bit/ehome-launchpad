import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Trash2, Plus, Users, DollarSign, Percent } from 'lucide-react';
import { toast } from 'sonner';

interface Participant {
  agent_id: string;
  agent_name: string;
  agent_email: string;
  commission_percentage: number;
  role_type: 'initiator' | 'collaborator' | 'referrer';
}

interface CobrokingDealModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (dealData: any) => Promise<any>;
  leads?: Array<{ id: string; name: string }>;
  properties?: Array<{ id: string; title: string }>;
}

export function CobrokingDealModal({ open, onClose, onSubmit, leads = [], properties = [] }: CobrokingDealModalProps) {
  const [formData, setFormData] = useState({
    lead_id: '',
    property_id: '',
    deal_title: '',
    deal_description: '',
    total_commission_amount: 0,
    deal_value: 0
  });

  const [participants, setParticipants] = useState<Participant[]>([]);
  const [newParticipant, setNewParticipant] = useState({
    agent_email: '',
    agent_name: '',
    commission_percentage: 0,
    role_type: 'collaborator' as const
  });
  const [loading, setLoading] = useState(false);

  const totalPercentage = participants.reduce((sum, p) => sum + p.commission_percentage, 0);
  const remainingPercentage = 100 - totalPercentage;

  const addParticipant = () => {
    if (!newParticipant.agent_email || !newParticipant.agent_name || newParticipant.commission_percentage <= 0) {
      toast.error('Please fill in all participant fields');
      return;
    }

    if (newParticipant.commission_percentage > remainingPercentage) {
      toast.error(`Commission percentage cannot exceed remaining ${remainingPercentage}%`);
      return;
    }

    if (participants.some(p => p.agent_email === newParticipant.agent_email)) {
      toast.error('Agent already added to this deal');
      return;
    }

    const participant: Participant = {
      agent_id: newParticipant.agent_email, // Will be resolved on backend
      agent_name: newParticipant.agent_name,
      agent_email: newParticipant.agent_email,
      commission_percentage: newParticipant.commission_percentage,
      role_type: newParticipant.role_type
    };

    setParticipants([...participants, participant]);
    setNewParticipant({
      agent_email: '',
      agent_name: '',
      commission_percentage: 0,
      role_type: 'collaborator'
    });
  };

  const removeParticipant = (index: number) => {
    setParticipants(participants.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.deal_title || !formData.total_commission_amount || participants.length === 0) {
      toast.error('Please fill in all required fields and add at least one participant');
      return;
    }

    if (Math.abs(totalPercentage - 100) > 0.01) {
      toast.error('Total commission percentage must equal 100%');
      return;
    }

    setLoading(true);
    try {
      await onSubmit({
        ...formData,
        participants
      });

      // Reset form
      setFormData({
        lead_id: '',
        property_id: '',
        deal_title: '',
        deal_description: '',
        total_commission_amount: 0,
        deal_value: 0
      });
      setParticipants([]);
      onClose();
    } catch (error) {
      console.error('Error creating co-broking deal:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Create Co-Broking Deal
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Deal Information */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <DollarSign className="h-4 w-4" />
                Deal Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="deal_title">Deal Title *</Label>
                  <Input
                    id="deal_title"
                    value={formData.deal_title}
                    onChange={(e) => setFormData({ ...formData, deal_title: e.target.value })}
                    placeholder="Enter deal title"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="lead_id">Associated Lead</Label>
                  <Select
                    value={formData.lead_id}
                    onValueChange={(value) => setFormData({ ...formData, lead_id: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a lead (optional)" />
                    </SelectTrigger>
                    <SelectContent>
                      {leads.filter(lead => lead.id && lead.id.trim() !== '').map((lead) => (
                        <SelectItem key={lead.id} value={lead.id}>{lead.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="property_id">Associated Property</Label>
                  <Select
                    value={formData.property_id}
                    onValueChange={(value) => setFormData({ ...formData, property_id: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a property (optional)" />
                    </SelectTrigger>
                    <SelectContent>
                      {properties.filter(property => property.id && property.id.trim() !== '').map((property) => (
                        <SelectItem key={property.id} value={property.id}>{property.title}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="total_commission_amount">Total Commission Amount (₦) *</Label>
                  <Input
                    id="total_commission_amount"
                    type="number"
                    value={formData.total_commission_amount}
                    onChange={(e) => setFormData({ ...formData, total_commission_amount: Number(e.target.value) })}
                    placeholder="0"
                    min="0"
                    step="0.01"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="deal_value">Deal Value (₦)</Label>
                  <Input
                    id="deal_value"
                    type="number"
                    value={formData.deal_value}
                    onChange={(e) => setFormData({ ...formData, deal_value: Number(e.target.value) })}
                    placeholder="0"
                    min="0"
                    step="0.01"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="deal_description">Description</Label>
                <Textarea
                  id="deal_description"
                  value={formData.deal_description}
                  onChange={(e) => setFormData({ ...formData, deal_description: e.target.value })}
                  placeholder="Describe the co-broking deal..."
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          {/* Participants Section */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Users className="h-4 w-4" />
                Participants & Commission Split
              </CardTitle>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Percent className="h-4 w-4" />
                Total: {totalPercentage}% | Remaining: {remainingPercentage}%
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Add New Participant */}
              <div className="grid grid-cols-1 md:grid-cols-5 gap-3 p-4 bg-muted/30 rounded-lg">
                <div className="space-y-2">
                  <Label>Agent Email</Label>
                  <Input
                    value={newParticipant.agent_email}
                    onChange={(e) => setNewParticipant({ ...newParticipant, agent_email: e.target.value })}
                    placeholder="agent@example.com"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Agent Name</Label>
                  <Input
                    value={newParticipant.agent_name}
                    onChange={(e) => setNewParticipant({ ...newParticipant, agent_name: e.target.value })}
                    placeholder="Agent Name"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Commission %</Label>
                  <Input
                    type="number"
                    value={newParticipant.commission_percentage}
                    onChange={(e) => setNewParticipant({ ...newParticipant, commission_percentage: Number(e.target.value) })}
                    placeholder="0"
                    min="0"
                    max={remainingPercentage}
                    step="0.01"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Role</Label>
                  <Select
                    value={newParticipant.role_type}
                    onValueChange={(value: any) => setNewParticipant({ ...newParticipant, role_type: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="collaborator">Collaborator</SelectItem>
                      <SelectItem value="referrer">Referrer</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-end">
                  <Button
                    type="button"
                    onClick={addParticipant}
                    disabled={remainingPercentage <= 0}
                    className="w-full"
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    Add
                  </Button>
                </div>
              </div>

              {/* Participants List */}
              {participants.length > 0 && (
                <div className="space-y-3">
                  <Separator />
                  <div className="space-y-2">
                    {participants.map((participant, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-background border rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="flex flex-col">
                            <span className="font-medium">{participant.agent_name}</span>
                            <span className="text-sm text-muted-foreground">{participant.agent_email}</span>
                          </div>
                          <Badge variant="secondary">{participant.role_type}</Badge>
                        </div>
                        
                        <div className="flex items-center gap-3">
                          <div className="text-right">
                            <div className="font-medium">{participant.commission_percentage}%</div>
                            <div className="text-sm text-muted-foreground">
                              ₦{((formData.total_commission_amount * participant.commission_percentage) / 100).toLocaleString()}
                            </div>
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => removeParticipant(index)}
                            className="text-destructive hover:text-destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {participants.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  <Users className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>No participants added yet</p>
                  <p className="text-sm">Add agents to collaborate on this deal</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Form Actions */}
          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={loading || participants.length === 0 || Math.abs(totalPercentage - 100) > 0.01}
            >
              {loading ? 'Creating...' : 'Create Co-Broking Deal'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}