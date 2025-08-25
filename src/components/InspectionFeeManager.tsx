import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useCustomAuth } from "@/hooks/useCustomAuth";
import { Settings, DollarSign, Eye, Edit3, Plus } from "lucide-react";
import { format } from "date-fns";

interface InspectionFee {
  id: string;
  property_id: string;
  fee_amount: number;
  currency: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  // We'll join with property data
  property?: {
    title: string;
    location: string;
    price: number;
  };
}

interface Property {
  id: string;
  title: string;
  location: string;
  price: number;
}

export const InspectionFeeManager = () => {
  const { user } = useCustomAuth();
  const { toast } = useToast();
  const [inspectionFees, setInspectionFees] = useState<InspectionFee[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingFee, setEditingFee] = useState<InspectionFee | null>(null);
  const [formData, setFormData] = useState({
    property_id: '',
    fee_amount: '',
    is_active: true
  });

  const fetchInspectionFees = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      // First get properties for this agent
      const { data: propertiesData, error: propertiesError } = await supabase
        .from('properties')
        .select('id, title, location, price')
        .eq('agent_id', user.id);

      if (propertiesError) throw propertiesError;
      setProperties(propertiesData || []);

      // Then get inspection fees for these properties  
      const { data: feesData, error: feesError } = await supabase
        .from('inspection_fees')
        .select('*')
        .eq('agent_id', user.id)
        .order('updated_at', { ascending: false });

      if (feesError) throw feesError;
      
      // Match fees with properties
      const feesWithProperties = (feesData || []).map(fee => {
        const property = propertiesData?.find(p => p.id === fee.property_id);
        return { ...fee, property };
      });
      
      setInspectionFees(feesWithProperties);
    } catch (error: any) {
      console.error('Error fetching inspection fees:', error);
      toast({
        title: "Error",
        description: "Failed to load inspection fees",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInspectionFees();
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    try {
      const feeData = {
        property_id: formData.property_id,
        agent_id: user.id,
        fee_amount: parseFloat(formData.fee_amount),
        is_active: formData.is_active
      };

      let result;
      if (editingFee) {
        result = await supabase
          .from('inspection_fees')
          .update(feeData)
          .eq('id', editingFee.id);
      } else {
        result = await supabase
          .from('inspection_fees')
          .insert(feeData);
      }

      if (result.error) throw result.error;

      toast({
        title: "Success",
        description: `Inspection fee ${editingFee ? 'updated' : 'created'} successfully`,
      });

      setDialogOpen(false);
      setEditingFee(null);
      setFormData({ property_id: '', fee_amount: '', is_active: true });
      fetchInspectionFees();
    } catch (error: any) {
      console.error('Error saving inspection fee:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to save inspection fee",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (fee: InspectionFee) => {
    setEditingFee(fee);
    setFormData({
      property_id: fee.property_id,
      fee_amount: fee.fee_amount.toString(),
      is_active: fee.is_active
    });
    setDialogOpen(true);
  };

  const toggleFeeStatus = async (feeId: string, isActive: boolean) => {
    try {
      const { error } = await supabase
        .from('inspection_fees')
        .update({ is_active: !isActive })
        .eq('id', feeId);

      if (error) throw error;

      toast({
        title: "Success",
        description: `Inspection fee ${!isActive ? 'activated' : 'deactivated'}`,
      });

      fetchInspectionFees();
    } catch (error: any) {
      console.error('Error updating fee status:', error);
      toast({
        title: "Error",
        description: "Failed to update fee status",
        variant: "destructive",
      });
    }
  };

  const openCreateDialog = () => {
    setEditingFee(null);
    setFormData({ property_id: '', fee_amount: '', is_active: true });
    setDialogOpen(true);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN'
    }).format(amount);
  };

  // Get properties that don't have active inspection fees
  const availableProperties = properties.filter(property => 
    !inspectionFees.some(fee => 
      fee.property_id === property.id && fee.is_active
    ) || (editingFee && editingFee.property_id === property.id)
  );

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              Inspection Fee Management
            </CardTitle>
            <CardDescription>
              Set inspection fees for your properties to collect payment before property viewings
            </CardDescription>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={openCreateDialog} className="flex items-center gap-2">
                <Plus className="h-4 w-4" />
                Add Inspection Fee
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>
                  {editingFee ? 'Edit Inspection Fee' : 'Set Inspection Fee'}
                </DialogTitle>
                <DialogDescription>
                  Set the fee amount users must pay to schedule an inspection for your property.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="property">Property</Label>
                  <select
                    id="property"
                    className="w-full mt-1 p-2 border rounded-md bg-background"
                    value={formData.property_id}
                    onChange={(e) => setFormData(prev => ({ ...prev, property_id: e.target.value }))}
                    required
                    disabled={loading}
                  >
                    <option value="">Select Property</option>
                    {availableProperties.map((property) => (
                      <option key={property.id} value={property.id}>
                        {property.title} - {property.location}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <Label htmlFor="fee_amount">Inspection Fee (₦)</Label>
                  <Input
                    id="fee_amount"
                    type="number"
                    min="1000"
                    max="100000"
                    step="100"
                    placeholder="Enter fee amount in Naira"
                    value={formData.fee_amount}
                    onChange={(e) => setFormData(prev => ({ ...prev, fee_amount: e.target.value }))}
                    required
                    disabled={loading}
                  />
                  <p className="text-sm text-muted-foreground mt-1">
                    Minimum: ₦1,000 | Maximum: ₦100,000
                  </p>
                </div>

                <div className="flex items-center space-x-2">
                  <Switch
                    id="is_active"
                    checked={formData.is_active}
                    onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_active: checked }))}
                    disabled={loading}
                  />
                  <Label htmlFor="is_active">Active</Label>
                </div>

                <div className="flex justify-end space-x-2 pt-4">
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => setDialogOpen(false)}
                    disabled={loading}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={loading}>
                    {loading ? 'Saving...' : (editingFee ? 'Update Fee' : 'Create Fee')}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        {loading && inspectionFees.length === 0 ? (
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : inspectionFees.length === 0 ? (
          <div className="text-center py-8">
            <DollarSign className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">No Inspection Fees Set</h3>
            <p className="text-muted-foreground mb-4">
              Start collecting inspection fees by setting fees for your properties.
            </p>
            <Button onClick={openCreateDialog}>
              <Plus className="h-4 w-4 mr-2" />
              Set Your First Fee
            </Button>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Property</TableHead>
                <TableHead>Fee Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {inspectionFees.map((fee) => (
                <TableRow key={fee.id}>
                  <TableCell>
                    <div>
                      <p className="font-medium">{fee.property?.title}</p>
                      <p className="text-sm text-muted-foreground">{fee.property?.location}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <DollarSign className="h-4 w-4 text-muted-foreground" />
                      {formatCurrency(fee.fee_amount)}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={fee.is_active ? "default" : "secondary"}>
                      {fee.is_active ? "Active" : "Inactive"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {format(new Date(fee.created_at), "MMM dd, yyyy")}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => handleEdit(fee)}
                      >
                        <Edit3 className="h-3 w-3" />
                      </Button>
                      <Switch
                        checked={fee.is_active}
                        onCheckedChange={() => toggleFeeStatus(fee.id, fee.is_active)}
                        disabled={loading}
                      />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
};