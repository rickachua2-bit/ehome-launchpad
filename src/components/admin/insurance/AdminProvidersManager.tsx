import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Shield, Edit, DollarSign, CheckCircle, XCircle, Loader2, Plus } from 'lucide-react';
import { toast } from 'sonner';

interface InsuranceProvider {
  id: string;
  name: string;
  description: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  license_number: string | null;
  naicom_license_number: string | null;
  established_year: number | null;
  rating: number | null;
  claims_approval_rate: number | null;
  claims_speed_days: number | null;
  total_policies: number | null;
  is_active: boolean | null;
  is_verified: boolean | null;
  logo_url: string | null;
  created_at: string;
}

interface InsurancePlan {
  id: string;
  provider_id: string;
  name: string;
  category: string;
  base_premium: number;
  daily_premium: number | null;
  weekly_premium: number | null;
  premium_type: string | null;
  max_coverage_amount: number | null;
  deductible_amount: number | null;
  is_active: boolean | null;
  is_popular: boolean | null;
  is_micro_insurance?: boolean | null;
  quick_purchase_enabled?: boolean | null;
  description: string | null;
}

export function AdminProvidersManager() {
  const [providers, setProviders] = useState<InsuranceProvider[]>([]);
  const [plans, setPlans] = useState<Record<string, InsurancePlan[]>>({});
  const [loading, setLoading] = useState(true);
  const [editingProvider, setEditingProvider] = useState<InsuranceProvider | null>(null);
  const [editingPlan, setEditingPlan] = useState<InsurancePlan | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isPlanDialogOpen, setIsPlanDialogOpen] = useState(false);
  const [isCreatePlanOpen, setIsCreatePlanOpen] = useState(false);
  const [selectedProviderId, setSelectedProviderId] = useState<string | null>(null);
  const [newPlan, setNewPlan] = useState<Partial<InsurancePlan>>({
    name: '',
    category: '',
    base_premium: 0,
    description: '',
    is_active: true,
    is_popular: false,
    premium_type: 'monthly'
  });

  useEffect(() => {
    fetchProviders();
  }, []);

  const fetchProviders = async () => {
    try {
      setLoading(true);
      
      // Fetch all providers
      const { data: providersData, error: providersError } = await supabase
        .from('insurance_providers')
        .select('*')
        .order('name');

      if (providersError) throw providersError;

      setProviders(providersData || []);

      // Fetch plans for all providers
      const { data: plansData, error: plansError } = await supabase
        .from('insurance_plans')
        .select('*')
        .order('name');

      if (plansError) throw plansError;

      // Group plans by provider_id
      const plansByProvider = (plansData || []).reduce((acc, plan) => {
        if (!acc[plan.provider_id]) {
          acc[plan.provider_id] = [];
        }
        acc[plan.provider_id].push(plan);
        return acc;
      }, {} as Record<string, InsurancePlan[]>);

      setPlans(plansByProvider);
    } catch (error) {
      console.error('Error fetching providers:', error);
      toast.error('Failed to load insurance providers');
    } finally {
      setLoading(false);
    }
  };

  const handleEditProvider = (provider: InsuranceProvider) => {
    setEditingProvider({ ...provider });
    setIsEditDialogOpen(true);
  };

  const handleSaveProvider = async () => {
    if (!editingProvider) return;

    try {
      const { error } = await supabase
        .from('insurance_providers')
        .update({
          name: editingProvider.name,
          description: editingProvider.description,
          contact_email: editingProvider.contact_email,
          contact_phone: editingProvider.contact_phone,
          license_number: editingProvider.license_number,
          naicom_license_number: editingProvider.naicom_license_number,
          claims_approval_rate: editingProvider.claims_approval_rate,
          claims_speed_days: editingProvider.claims_speed_days,
          is_active: editingProvider.is_active,
          is_verified: editingProvider.is_verified,
          rating: editingProvider.rating,
        })
        .eq('id', editingProvider.id);

      if (error) throw error;

      toast.success('Provider updated successfully');
      setIsEditDialogOpen(false);
      fetchProviders();
    } catch (error) {
      console.error('Error updating provider:', error);
      toast.error('Failed to update provider');
    }
  };

  const handleEditPlan = (plan: InsurancePlan) => {
    setEditingPlan({ ...plan });
    setIsPlanDialogOpen(true);
  };

  const handleSavePlan = async () => {
    if (!editingPlan) return;

    try {
      const { error } = await supabase
        .from('insurance_plans')
        .update({
          name: editingPlan.name,
          base_premium: editingPlan.base_premium,
          daily_premium: editingPlan.daily_premium,
          weekly_premium: editingPlan.weekly_premium,
          max_coverage_amount: editingPlan.max_coverage_amount,
          deductible_amount: editingPlan.deductible_amount,
          is_active: editingPlan.is_active,
          is_popular: editingPlan.is_popular,
          description: editingPlan.description,
        })
        .eq('id', editingPlan.id);

      if (error) throw error;

      toast.success('Plan updated successfully');
      setIsPlanDialogOpen(false);
      fetchProviders();
    } catch (error) {
      console.error('Error updating plan:', error);
      toast.error('Failed to update plan');
    }
  };

  const toggleProviderStatus = async (providerId: string, currentStatus: boolean | null) => {
    try {
      const { error } = await supabase
        .from('insurance_providers')
        .update({ is_active: !currentStatus })
        .eq('id', providerId);

      if (error) throw error;

      toast.success(`Provider ${!currentStatus ? 'activated' : 'deactivated'} successfully`);
      fetchProviders();
    } catch (error) {
      console.error('Error toggling provider status:', error);
      toast.error('Failed to update provider status');
    }
  };

  const handleCreatePlan = (providerId: string) => {
    setSelectedProviderId(providerId);
    setNewPlan({
      name: '',
      category: '',
      base_premium: 0,
      description: '',
      is_active: true,
      is_popular: false,
      premium_type: 'monthly',
      provider_id: providerId
    });
    setIsCreatePlanOpen(true);
  };

  const handleSaveNewPlan = async () => {
    if (!newPlan.provider_id || !newPlan.name || !newPlan.category) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      const { error } = await supabase
        .from('insurance_plans')
        .insert([{
          provider_id: newPlan.provider_id,
          name: newPlan.name,
          category: newPlan.category,
          base_premium: newPlan.base_premium || 0,
          daily_premium: newPlan.daily_premium || null,
          weekly_premium: newPlan.weekly_premium || null,
          premium_type: newPlan.premium_type || 'monthly',
          max_coverage_amount: newPlan.max_coverage_amount || null,
          deductible_amount: newPlan.deductible_amount || null,
          description: newPlan.description || null,
          is_active: newPlan.is_active !== false,
          is_popular: newPlan.is_popular || false,
          is_micro_insurance: newPlan.is_micro_insurance || false,
          quick_purchase_enabled: newPlan.quick_purchase_enabled || false,
        }]);

      if (error) throw error;

      toast.success('Insurance plan created successfully');
      setIsCreatePlanOpen(false);
      fetchProviders();
      setNewPlan({
        name: '',
        category: '',
        base_premium: 0,
        description: '',
        is_active: true,
        is_popular: false,
        premium_type: 'monthly'
      });
    } catch (error) {
      console.error('Error creating plan:', error);
      toast.error('Failed to create insurance plan');
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-12">
          <div className="flex flex-col items-center justify-center">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
            <p className="mt-4 text-muted-foreground">Loading insurance providers...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5" />
            Insurance Providers & Pricing Management
          </CardTitle>
          <CardDescription>
            View and manage all insurance providers, their commission rates, and pricing plans
          </CardDescription>
        </CardHeader>
        <CardContent>
          {providers.length === 0 ? (
            <div className="text-center py-12">
              <Shield className="w-16 h-16 mx-auto text-muted-foreground opacity-50" />
              <p className="mt-4 text-lg text-muted-foreground">No insurance providers found</p>
              <p className="text-sm text-muted-foreground">Add providers to get started</p>
            </div>
          ) : (
            <div className="space-y-8">
              {providers.map((provider) => (
                <div key={provider.id} className="border rounded-lg p-6 space-y-4">
                  {/* Provider Header */}
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <div className="p-3 bg-primary/10 rounded-lg">
                        <Shield className="w-8 h-8 text-primary" />
                      </div>
                      <div>
                        <div className="flex items-center gap-3">
                          <h3 className="text-xl font-semibold">{provider.name}</h3>
                          <Badge variant={provider.is_active ? 'default' : 'secondary'}>
                            {provider.is_active ? 'Active' : 'Inactive'}
                          </Badge>
                          {provider.is_verified && (
                            <Badge variant="outline" className="border-success text-success">
                              <CheckCircle className="w-3 h-3 mr-1" />
                              Verified
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">
                          {provider.description || 'No description'}
                        </p>
                        <div className="flex items-center gap-4 mt-2 text-sm">
                          {provider.license_number && (
                            <span className="text-muted-foreground">
                              License: {provider.license_number}
                            </span>
                          )}
                          {provider.established_year && (
                            <span className="text-muted-foreground">
                              Est. {provider.established_year}
                            </span>
                          )}
                          {provider.rating && (
                            <span className="text-accent">★ {provider.rating}/5.0</span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleEditProvider(provider)}
                      >
                        <Edit className="w-4 h-4 mr-2" />
                        Edit Provider
                      </Button>
                      <Button
                        size="sm"
                        variant={provider.is_active ? 'destructive' : 'default'}
                        onClick={() => toggleProviderStatus(provider.id, provider.is_active)}
                      >
                        {provider.is_active ? (
                          <>
                            <XCircle className="w-4 h-4 mr-2" />
                            Deactivate
                          </>
                        ) : (
                          <>
                            <CheckCircle className="w-4 h-4 mr-2" />
                            Activate
                          </>
                        )}
                      </Button>
                    </div>
                  </div>

                  {/* Provider Stats */}
                  <div className="grid grid-cols-4 gap-4 p-4 bg-muted/30 rounded-lg">
                    <div>
                      <p className="text-xs text-muted-foreground">Total Policies</p>
                      <p className="text-lg font-semibold">{provider.total_policies || 0}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Approval Rate</p>
                      <p className="text-lg font-semibold text-success">
                        {provider.claims_approval_rate || 0}%
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Claims Speed</p>
                      <p className="text-lg font-semibold">
                        {provider.claims_speed_days || 0} days
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Active Plans</p>
                      <p className="text-lg font-semibold">
                        {plans[provider.id]?.filter(p => p.is_active).length || 0}
                      </p>
                    </div>
                  </div>

                  {/* Insurance Plans */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-sm font-semibold flex items-center gap-2">
                        <DollarSign className="w-4 h-4" />
                        Insurance Plans & Pricing
                      </h4>
                      <Button
                        size="sm"
                        onClick={() => handleCreatePlan(provider.id)}
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Add New Plan
                      </Button>
                    </div>
                    {plans[provider.id]?.length > 0 ? (
                      <div className="border rounded-lg">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Plan Name</TableHead>
                              <TableHead>Category</TableHead>
                              <TableHead>Base Premium</TableHead>
                              <TableHead>Daily/Weekly</TableHead>
                              <TableHead>Max Coverage</TableHead>
                              <TableHead>Status</TableHead>
                              <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {plans[provider.id].map((plan) => (
                              <TableRow key={plan.id}>
                                <TableCell>
                                  <div>
                                    <p className="font-medium">{plan.name}</p>
                                    {plan.is_popular && (
                                      <Badge variant="outline" className="text-xs mt-1">
                                        Popular
                                      </Badge>
                                    )}
                                  </div>
                                </TableCell>
                                <TableCell>
                                  <Badge variant="outline">{plan.category}</Badge>
                                </TableCell>
                                <TableCell className="font-semibold">
                                  ₦{(plan.base_premium / 100).toLocaleString()}
                                </TableCell>
                                <TableCell>
                                  <div className="text-sm">
                                    {plan.daily_premium && (
                                      <div>Daily: ₦{(plan.daily_premium / 100).toLocaleString()}</div>
                                    )}
                                    {plan.weekly_premium && (
                                      <div>Weekly: ₦{(plan.weekly_premium / 100).toLocaleString()}</div>
                                    )}
                                    {!plan.daily_premium && !plan.weekly_premium && (
                                      <span className="text-muted-foreground">N/A</span>
                                    )}
                                  </div>
                                </TableCell>
                                <TableCell>
                                  {plan.max_coverage_amount ? (
                                    <span>₦{(plan.max_coverage_amount / 100).toLocaleString()}</span>
                                  ) : (
                                    <span className="text-muted-foreground">Unlimited</span>
                                  )}
                                </TableCell>
                                <TableCell>
                                  <Badge variant={plan.is_active ? 'default' : 'secondary'}>
                                    {plan.is_active ? 'Active' : 'Inactive'}
                                  </Badge>
                                </TableCell>
                                <TableCell className="text-right">
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => handleEditPlan(plan)}
                                  >
                                    <Edit className="w-3 h-3 mr-1" />
                                    Edit
                                  </Button>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    ) : (
                      <div className="text-center py-8 border rounded-lg bg-muted/20">
                        <p className="text-sm text-muted-foreground">No plans available for this provider</p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Edit Provider Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Provider Details</DialogTitle>
            <DialogDescription>
              Update provider information, commission rates, and performance metrics
            </DialogDescription>
          </DialogHeader>
          {editingProvider && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Provider Name</Label>
                  <Input
                    value={editingProvider.name}
                    onChange={(e) => setEditingProvider({ ...editingProvider, name: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>License Number</Label>
                  <Input
                    value={editingProvider.license_number || ''}
                    onChange={(e) => setEditingProvider({ ...editingProvider, license_number: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea
                  value={editingProvider.description || ''}
                  onChange={(e) => setEditingProvider({ ...editingProvider, description: e.target.value })}
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Contact Email</Label>
                  <Input
                    type="email"
                    value={editingProvider.contact_email || ''}
                    onChange={(e) => setEditingProvider({ ...editingProvider, contact_email: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Contact Phone</Label>
                  <Input
                    value={editingProvider.contact_phone || ''}
                    onChange={(e) => setEditingProvider({ ...editingProvider, contact_phone: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Claims Approval Rate (%)</Label>
                  <Input
                    type="number"
                    min="0"
                    max="100"
                    value={editingProvider.claims_approval_rate || 0}
                    onChange={(e) => setEditingProvider({ ...editingProvider, claims_approval_rate: parseFloat(e.target.value) })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Claims Speed (days)</Label>
                  <Input
                    type="number"
                    min="0"
                    value={editingProvider.claims_speed_days || 0}
                    onChange={(e) => setEditingProvider({ ...editingProvider, claims_speed_days: parseInt(e.target.value) })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Rating (1-5)</Label>
                  <Input
                    type="number"
                    min="1"
                    max="5"
                    step="0.1"
                    value={editingProvider.rating || 0}
                    onChange={(e) => setEditingProvider({ ...editingProvider, rating: parseFloat(e.target.value) })}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <Label>Active Status</Label>
                  <p className="text-sm text-muted-foreground">Provider can accept new policies</p>
                </div>
                <Switch
                  checked={editingProvider.is_active || false}
                  onCheckedChange={(checked) => setEditingProvider({ ...editingProvider, is_active: checked })}
                />
              </div>

              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <Label>Verified Status</Label>
                  <p className="text-sm text-muted-foreground">Provider is verified and trusted</p>
                </div>
                <Switch
                  checked={editingProvider.is_verified || false}
                  onCheckedChange={(checked) => setEditingProvider({ ...editingProvider, is_verified: checked })}
                />
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleSaveProvider}>
                  Save Changes
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Plan Dialog */}
      <Dialog open={isPlanDialogOpen} onOpenChange={setIsPlanDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Insurance Plan & Pricing</DialogTitle>
            <DialogDescription>
              Update plan details, premiums, and coverage amounts
            </DialogDescription>
          </DialogHeader>
          {editingPlan && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Plan Name</Label>
                  <Input
                    value={editingPlan.name}
                    onChange={(e) => setEditingPlan({ ...editingPlan, name: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Category</Label>
                  <Input
                    value={editingPlan.category}
                    onChange={(e) => setEditingPlan({ ...editingPlan, category: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea
                  value={editingPlan.description || ''}
                  onChange={(e) => setEditingPlan({ ...editingPlan, description: e.target.value })}
                  rows={2}
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Base Premium (₦)</Label>
                  <Input
                    type="number"
                    min="0"
                    value={editingPlan.base_premium / 100}
                    onChange={(e) => setEditingPlan({ ...editingPlan, base_premium: parseFloat(e.target.value) * 100 })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Daily Premium (₦)</Label>
                  <Input
                    type="number"
                    min="0"
                    value={editingPlan.daily_premium ? editingPlan.daily_premium / 100 : ''}
                    onChange={(e) => setEditingPlan({ ...editingPlan, daily_premium: e.target.value ? parseFloat(e.target.value) * 100 : null })}
                    placeholder="Optional"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Weekly Premium (₦)</Label>
                  <Input
                    type="number"
                    min="0"
                    value={editingPlan.weekly_premium ? editingPlan.weekly_premium / 100 : ''}
                    onChange={(e) => setEditingPlan({ ...editingPlan, weekly_premium: e.target.value ? parseFloat(e.target.value) * 100 : null })}
                    placeholder="Optional"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Max Coverage Amount (₦)</Label>
                  <Input
                    type="number"
                    min="0"
                    value={editingPlan.max_coverage_amount ? editingPlan.max_coverage_amount / 100 : ''}
                    onChange={(e) => setEditingPlan({ ...editingPlan, max_coverage_amount: e.target.value ? parseFloat(e.target.value) * 100 : null })}
                    placeholder="Optional"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Deductible Amount (₦)</Label>
                  <Input
                    type="number"
                    min="0"
                    value={editingPlan.deductible_amount ? editingPlan.deductible_amount / 100 : ''}
                    onChange={(e) => setEditingPlan({ ...editingPlan, deductible_amount: e.target.value ? parseFloat(e.target.value) * 100 : null })}
                    placeholder="Optional"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <Label>Active Status</Label>
                  <p className="text-sm text-muted-foreground">Plan is available for purchase</p>
                </div>
                <Switch
                  checked={editingPlan.is_active || false}
                  onCheckedChange={(checked) => setEditingPlan({ ...editingPlan, is_active: checked })}
                />
              </div>

              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <Label>Popular Plan</Label>
                  <p className="text-sm text-muted-foreground">Highlight as a popular choice</p>
                </div>
                <Switch
                  checked={editingPlan.is_popular || false}
                  onCheckedChange={(checked) => setEditingPlan({ ...editingPlan, is_popular: checked })}
                />
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsPlanDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleSavePlan}>
                  Save Changes
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Create Plan Dialog */}
      <Dialog open={isCreatePlanOpen} onOpenChange={setIsCreatePlanOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create New Insurance Plan</DialogTitle>
            <DialogDescription>
              Add a new insurance plan for the selected provider
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Plan Name *</Label>
                <Input
                  placeholder="e.g., Premium Home Insurance"
                  value={newPlan.name}
                  onChange={(e) => setNewPlan({ ...newPlan, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Category *</Label>
                <Input
                  placeholder="e.g., homeowners, renters"
                  value={newPlan.category}
                  onChange={(e) => setNewPlan({ ...newPlan, category: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea
                placeholder="Describe what this plan covers..."
                value={newPlan.description || ''}
                onChange={(e) => setNewPlan({ ...newPlan, description: e.target.value })}
                rows={3}
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Base Premium (₦) *</Label>
                <Input
                  type="number"
                  min="0"
                  placeholder="e.g., 5000"
                  value={newPlan.base_premium ? newPlan.base_premium / 100 : ''}
                  onChange={(e) => setNewPlan({ ...newPlan, base_premium: parseFloat(e.target.value) * 100 })}
                />
              </div>
              <div className="space-y-2">
                <Label>Daily Premium (₦)</Label>
                <Input
                  type="number"
                  min="0"
                  placeholder="Optional"
                  value={newPlan.daily_premium ? newPlan.daily_premium / 100 : ''}
                  onChange={(e) => setNewPlan({ ...newPlan, daily_premium: e.target.value ? parseFloat(e.target.value) * 100 : null })}
                />
              </div>
              <div className="space-y-2">
                <Label>Weekly Premium (₦)</Label>
                <Input
                  type="number"
                  min="0"
                  placeholder="Optional"
                  value={newPlan.weekly_premium ? newPlan.weekly_premium / 100 : ''}
                  onChange={(e) => setNewPlan({ ...newPlan, weekly_premium: e.target.value ? parseFloat(e.target.value) * 100 : null })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Max Coverage Amount (₦)</Label>
                <Input
                  type="number"
                  min="0"
                  placeholder="e.g., 1000000"
                  value={newPlan.max_coverage_amount ? newPlan.max_coverage_amount / 100 : ''}
                  onChange={(e) => setNewPlan({ ...newPlan, max_coverage_amount: e.target.value ? parseFloat(e.target.value) * 100 : null })}
                />
              </div>
              <div className="space-y-2">
                <Label>Deductible Amount (₦)</Label>
                <Input
                  type="number"
                  min="0"
                  placeholder="e.g., 10000"
                  value={newPlan.deductible_amount ? newPlan.deductible_amount / 100 : ''}
                  onChange={(e) => setNewPlan({ ...newPlan, deductible_amount: e.target.value ? parseFloat(e.target.value) * 100 : null })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <Label>Active</Label>
                  <p className="text-sm text-muted-foreground">Available for purchase</p>
                </div>
                <Switch
                  checked={newPlan.is_active !== false}
                  onCheckedChange={(checked) => setNewPlan({ ...newPlan, is_active: checked })}
                />
              </div>

              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <Label>Popular</Label>
                  <p className="text-sm text-muted-foreground">Featured plan</p>
                </div>
                <Switch
                  checked={newPlan.is_popular || false}
                  onCheckedChange={(checked) => setNewPlan({ ...newPlan, is_popular: checked })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <Label>Micro Insurance</Label>
                  <p className="text-sm text-muted-foreground">Low-cost coverage</p>
                </div>
                <Switch
                  checked={newPlan.is_micro_insurance || false}
                  onCheckedChange={(checked) => setNewPlan({ ...newPlan, is_micro_insurance: checked })}
                />
              </div>

              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <Label>Quick Purchase</Label>
                  <p className="text-sm text-muted-foreground">One-click buy</p>
                </div>
                <Switch
                  checked={newPlan.quick_purchase_enabled || false}
                  onCheckedChange={(checked) => setNewPlan({ ...newPlan, quick_purchase_enabled: checked })}
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button variant="outline" onClick={() => setIsCreatePlanOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleSaveNewPlan}>
                <Plus className="w-4 h-4 mr-2" />
                Create Plan
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
