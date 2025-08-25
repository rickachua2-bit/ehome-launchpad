import { useState } from "react";
import { CommissionEscrowCard } from "./CommissionEscrowCard";
import { CommissionEscrowModal } from "./CommissionEscrowModal";
import { Button } from "@/components/ui/button";
import { Plus, Shield } from "lucide-react";
import { Lead } from "@/hooks/useLeads";

interface CommissionEscrow {
  id: string;
  lead_id: string;
  referrer_id: string;
  assignee_id: string;
  deal_amount: number;
  commission_type: 'percentage' | 'fixed';
  commission_value: number;
  commission_amount: number;
  escrow_status: 'pending' | 'held' | 'released' | 'disputed' | 'cancelled';
  deal_confirmed_by_referrer: boolean;
  deal_confirmed_by_assignee: boolean;
  release_date?: string;
  created_at: string;
}

interface CommissionEscrowListProps {
  escrows: CommissionEscrow[];
  currentUserId: string;
  onConfirmDeal: (escrowId: string) => void;
  onReleaseEscrow: (escrowId: string) => void;
  onCreateEscrow: (leadId: string, referrerId: string, assigneeId: string, dealAmount: number, commissionType: 'percentage' | 'fixed', commissionValue: number) => Promise<void>;
  leads: Lead[];
  isAdmin?: boolean;
  minPercentage?: number;
  maxPercentage?: number;
  defaultPercentage?: number;
}

export function CommissionEscrowList({
  escrows,
  currentUserId,
  onConfirmDeal,
  onReleaseEscrow,
  onCreateEscrow,
  leads,
  isAdmin = false,
  minPercentage = 5,
  maxPercentage = 20,
  defaultPercentage = 10
}: CommissionEscrowListProps) {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);

  // Filter leads that have referral relationships but no commission escrow
  const availableLeads = leads.filter(lead => 
    (lead.referrer_id || lead.received_from) && 
    lead.stage?.name?.toLowerCase().includes('closed') &&
    !escrows.some(escrow => escrow.lead_id === lead.id)
  );

  const handleCreateEscrow = async (dealAmount: number, commissionType: 'percentage' | 'fixed', commissionValue: number) => {
    if (!selectedLead) return;
    
    const referrerId = selectedLead.referrer_id || selectedLead.received_from;
    const assigneeId = selectedLead.agent_id;
    
    if (!referrerId || !assigneeId) return;
    
    await onCreateEscrow(selectedLead.id, referrerId, assigneeId, dealAmount, commissionType, commissionValue);
    setShowCreateModal(false);
    setSelectedLead(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Shield className="h-5 w-5 text-primary" />
          <h3 className="text-lg font-semibold">Commission Escrows</h3>
        </div>
        
        {availableLeads.length > 0 && (
          <Button 
            onClick={() => setShowCreateModal(true)}
            size="sm"
            className="flex items-center gap-2"
          >
            <Plus className="h-4 w-4" />
            Setup Escrow
          </Button>
        )}
      </div>

      {escrows.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          <Shield className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>No commission escrows found</p>
          {availableLeads.length > 0 && (
            <p className="text-sm mt-2">Create an escrow for your closed referral deals</p>
          )}
        </div>
      ) : (
        <div className="grid gap-4">
          {escrows.map((escrow) => (
            <CommissionEscrowCard
              key={escrow.id}
              escrow={escrow}
              currentUserId={currentUserId}
              onConfirmDeal={onConfirmDeal}
              onReleaseEscrow={onReleaseEscrow}
              isAdmin={isAdmin}
            />
          ))}
        </div>
      )}

      {/* Lead Selection and Commission Setup Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-card p-6 rounded-lg max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold mb-4">Select Lead for Commission Escrow</h3>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {availableLeads.map((lead) => (
                <Button
                  key={lead.id}
                  variant="outline"
                  className="w-full justify-start text-left h-auto p-3"
                  onClick={() => {
                    setSelectedLead(lead);
                    setShowCreateModal(false);
                  }}
                >
                  <div>
                    <div className="font-medium">{lead.name}</div>
                    <div className="text-sm text-muted-foreground">
                      {lead.property_of_interest} • Budget: ₦{(lead.budget || lead.budget_max || 0).toLocaleString()}
                    </div>
                  </div>
                </Button>
              ))}
            </div>
            <Button 
              variant="ghost" 
              className="w-full mt-4"
              onClick={() => setShowCreateModal(false)}
            >
              Cancel
            </Button>
          </div>
        </div>
      )}

      <CommissionEscrowModal
        isOpen={!!selectedLead}
        onClose={() => setSelectedLead(null)}
        onCreateEscrow={handleCreateEscrow}
        lead={selectedLead}
        minPercentage={minPercentage}
        maxPercentage={maxPercentage}
        defaultPercentage={defaultPercentage}
      />
    </div>
  );
}