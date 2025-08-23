import React, { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { CalendarIcon, Plus, Edit, Trash2, Tag, Clock, Calendar as CalendarDaysIcon, Percent } from "lucide-react";
import { format } from "date-fns";
import { usePromotions, Promotion } from "@/hooks/usePromotions";
import { Property } from "@/hooks/useProperties";

interface ServiceApartmentPromotionManagerProps {
  property: Property;
  onPromotionUpdate?: () => void;
}

const promotionTypes = [
  { value: 'percentage', label: 'Percentage Discount', icon: Percent },
  { value: 'fixed_amount', label: 'Fixed Amount Off', icon: Tag },
  { value: 'length_of_stay', label: 'Length of Stay Deal', icon: CalendarDaysIcon },
  { value: 'early_bird', label: 'Early Bird Discount', icon: Clock },
  { value: 'last_minute', label: 'Last Minute Deal', icon: Clock },
];

export const ServiceApartmentPromotionManager: React.FC<ServiceApartmentPromotionManagerProps> = ({
  property,
  onPromotionUpdate
}) => {
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingPromotion, setEditingPromotion] = useState<Promotion | null>(null);
  const [validFromDate, setValidFromDate] = useState<Date>();
  const [validUntilDate, setValidUntilDate] = useState<Date>();

  const [newPromotion, setNewPromotion] = useState<Omit<Promotion, 'id' | 'property_id' | 'created_at' | 'updated_at'>>({
    promotion_name: '',
    promotion_type: 'percentage',
    is_active: true,
  });

  const { loading, createPromotion, updatePromotion, deletePromotion, fetchPromotions } = usePromotions();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
    }).format(amount);
  };

  const loadPromotions = async () => {
    const data = await fetchPromotions(property.id);
    // Cast the data to match our interface
    setPromotions(data as Promotion[]);
  };

  useEffect(() => {
    loadPromotions();
  }, [property.id]);

  const handleCreatePromotion = async () => {
    const promotionData = {
      ...newPromotion,
      valid_from: validFromDate ? format(validFromDate, 'yyyy-MM-dd') : undefined,
      valid_until: validUntilDate ? format(validUntilDate, 'yyyy-MM-dd') : undefined,
    };

    const created = await createPromotion(property.id, promotionData);
    if (created) {
      resetForm();
      setIsDialogOpen(false);
      loadPromotions();
      onPromotionUpdate?.();
    }
  };

  const handleUpdatePromotion = async () => {
    if (!editingPromotion?.id) return;

    const updated = await updatePromotion(editingPromotion.id, {
      ...editingPromotion,
      valid_from: validFromDate ? format(validFromDate, 'yyyy-MM-dd') : undefined,
      valid_until: validUntilDate ? format(validUntilDate, 'yyyy-MM-dd') : undefined,
    });

    if (updated) {
      resetForm();
      setIsDialogOpen(false);
      loadPromotions();
      onPromotionUpdate?.();
    }
  };

  const handleDeletePromotion = async (id: string) => {
    const success = await deletePromotion(id);
    if (success) {
      loadPromotions();
      onPromotionUpdate?.();
    }
  };

  const resetForm = () => {
    setNewPromotion({
      promotion_name: '',
      promotion_type: 'percentage',
      is_active: true,
    });
    setEditingPromotion(null);
    setValidFromDate(undefined);
    setValidUntilDate(undefined);
  };

  const openEditDialog = (promotion: Promotion) => {
    setEditingPromotion(promotion);
    if (promotion.valid_from) {
      setValidFromDate(new Date(promotion.valid_from));
    }
    if (promotion.valid_until) {
      setValidUntilDate(new Date(promotion.valid_until));
    }
    setIsDialogOpen(true);
  };

  const currentPromotion = editingPromotion || newPromotion;
  const setCurrentPromotion = editingPromotion 
    ? setEditingPromotion 
    : setNewPromotion;

  const getPromotionTypeIcon = (type: string) => {
    const promotionType = promotionTypes.find(t => t.value === type);
    const Icon = promotionType?.icon || Tag;
    return <Icon className="h-4 w-4" />;
  };

  const getPromotionDescription = (promotion: Promotion) => {
    switch (promotion.promotion_type) {
      case 'percentage':
        return `${promotion.percentage_off}% off`;
      case 'fixed_amount':
        return `${formatCurrency(promotion.fixed_amount_off || 0)} off`;
      case 'length_of_stay':
        return `Stay ${promotion.min_nights_required} nights, get ${promotion.free_nights_offered} free`;
      case 'early_bird':
        return `Book ${promotion.advance_booking_days} days ahead - ${promotion.percentage_off ? promotion.percentage_off + '% off' : formatCurrency(promotion.fixed_amount_off || 0) + ' off'}`;
      case 'last_minute':
        return `Book within ${promotion.last_minute_hours} hours - ${promotion.percentage_off ? promotion.percentage_off + '% off' : formatCurrency(promotion.fixed_amount_off || 0) + ' off'}`;
      default:
        return 'Discount available';
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Promotions & Discounts</CardTitle>
          <CardDescription>
            Create and manage promotional offers to attract more bookings.
          </CardDescription>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="h-4 w-4 mr-2" />
              Add Promotion
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingPromotion ? 'Edit Promotion' : 'Create New Promotion'}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="promotion-name">Promotion Name</Label>
                  <Input
                    id="promotion-name"
                    value={currentPromotion.promotion_name}
                    onChange={(e) => setCurrentPromotion(prev => ({ ...prev!, promotion_name: e.target.value }))}
                    placeholder="e.g., Summer Special"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Promotion Type</Label>
                  <Select
                    value={currentPromotion.promotion_type}
                    onValueChange={(value: any) => setCurrentPromotion(prev => ({ 
                      ...prev!, 
                      promotion_type: value,
                      // Reset type-specific fields
                      percentage_off: undefined,
                      fixed_amount_off: undefined,
                      min_nights_required: undefined,
                      free_nights_offered: undefined,
                      advance_booking_days: undefined,
                      last_minute_hours: undefined,
                    }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {promotionTypes.map(type => (
                        <SelectItem key={type.value} value={type.value}>
                          <div className="flex items-center gap-2">
                            <type.icon className="h-4 w-4" />
                            {type.label}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Type-specific fields */}
                {currentPromotion.promotion_type === 'percentage' && (
                  <div className="space-y-2">
                    <Label htmlFor="percentage">Percentage Off (%)</Label>
                    <Input
                      id="percentage"
                      type="number"
                      min="1"
                      max="100"
                      value={currentPromotion.percentage_off || ''}
                      onChange={(e) => setCurrentPromotion(prev => ({ ...prev!, percentage_off: Number(e.target.value) }))}
                      placeholder="10"
                    />
                  </div>
                )}

                {currentPromotion.promotion_type === 'fixed_amount' && (
                  <div className="space-y-2">
                    <Label htmlFor="fixed-amount">Fixed Amount Off (₦)</Label>
                    <Input
                      id="fixed-amount"
                      type="number"
                      min="0"
                      value={currentPromotion.fixed_amount_off || ''}
                      onChange={(e) => setCurrentPromotion(prev => ({ ...prev!, fixed_amount_off: Number(e.target.value) }))}
                      placeholder="5000"
                    />
                  </div>
                )}

                {currentPromotion.promotion_type === 'length_of_stay' && (
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="min-nights">Minimum Nights</Label>
                      <Input
                        id="min-nights"
                        type="number"
                        min="1"
                        value={currentPromotion.min_nights_required || ''}
                        onChange={(e) => setCurrentPromotion(prev => ({ ...prev!, min_nights_required: Number(e.target.value) }))}
                        placeholder="5"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="free-nights">Free Nights</Label>
                      <Input
                        id="free-nights"
                        type="number"
                        min="1"
                        value={currentPromotion.free_nights_offered || ''}
                        onChange={(e) => setCurrentPromotion(prev => ({ ...prev!, free_nights_offered: Number(e.target.value) }))}
                        placeholder="1"
                      />
                    </div>
                  </div>
                )}

                {currentPromotion.promotion_type === 'early_bird' && (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="advance-days">Advance Booking Days</Label>
                      <Input
                        id="advance-days"
                        type="number"
                        min="1"
                        value={currentPromotion.advance_booking_days || ''}
                        onChange={(e) => setCurrentPromotion(prev => ({ ...prev!, advance_booking_days: Number(e.target.value) }))}
                        placeholder="14"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="early-percentage">Percentage Off (%)</Label>
                        <Input
                          id="early-percentage"
                          type="number"
                          min="0"
                          max="100"
                          value={currentPromotion.percentage_off || ''}
                          onChange={(e) => setCurrentPromotion(prev => ({ ...prev!, percentage_off: Number(e.target.value) || undefined }))}
                          placeholder="15"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="early-fixed">OR Fixed Amount (₦)</Label>
                        <Input
                          id="early-fixed"
                          type="number"
                          min="0"
                          value={currentPromotion.fixed_amount_off || ''}
                          onChange={(e) => setCurrentPromotion(prev => ({ ...prev!, fixed_amount_off: Number(e.target.value) || undefined }))}
                          placeholder="10000"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {currentPromotion.promotion_type === 'last_minute' && (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="last-minute-hours">Last Minute Hours</Label>
                      <Input
                        id="last-minute-hours"
                        type="number"
                        min="1"
                        value={currentPromotion.last_minute_hours || ''}
                        onChange={(e) => setCurrentPromotion(prev => ({ ...prev!, last_minute_hours: Number(e.target.value) }))}
                        placeholder="48"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="last-percentage">Percentage Off (%)</Label>
                        <Input
                          id="last-percentage"
                          type="number"
                          min="0"
                          max="100"
                          value={currentPromotion.percentage_off || ''}
                          onChange={(e) => setCurrentPromotion(prev => ({ ...prev!, percentage_off: Number(e.target.value) || undefined }))}
                          placeholder="20"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="last-fixed">OR Fixed Amount (₦)</Label>
                        <Input
                          id="last-fixed"
                          type="number"
                          min="0"
                          value={currentPromotion.fixed_amount_off || ''}
                          onChange={(e) => setCurrentPromotion(prev => ({ ...prev!, fixed_amount_off: Number(e.target.value) || undefined }))}
                          placeholder="15000"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Date restrictions */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Valid From (Optional)</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className={cn(
                            "w-full justify-start text-left font-normal",
                            !validFromDate && "text-muted-foreground"
                          )}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {validFromDate ? format(validFromDate, "PPP") : "Select date"}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={validFromDate}
                          onSelect={setValidFromDate}
                          initialFocus
                          className="p-3 pointer-events-auto"
                        />
                      </PopoverContent>
                    </Popover>
                  </div>

                  <div className="space-y-2">
                    <Label>Valid Until (Optional)</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className={cn(
                            "w-full justify-start text-left font-normal",
                            !validUntilDate && "text-muted-foreground"
                          )}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {validUntilDate ? format(validUntilDate, "PPP") : "Select date"}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={validUntilDate}
                          onSelect={setValidUntilDate}
                          initialFocus
                          className="p-3 pointer-events-auto"
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                </div>

                {/* Additional settings */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="max-usage">Usage Limit (Optional)</Label>
                    <Input
                      id="max-usage"
                      type="number"
                      min="1"
                      value={currentPromotion.max_usage_limit || ''}
                      onChange={(e) => setCurrentPromotion(prev => ({ ...prev!, max_usage_limit: Number(e.target.value) || undefined }))}
                      placeholder="First 10 bookings"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="min-booking">Min Booking Amount (₦)</Label>
                    <Input
                      id="min-booking"
                      type="number"
                      min="0"
                      value={currentPromotion.min_booking_amount || ''}
                      onChange={(e) => setCurrentPromotion(prev => ({ ...prev!, min_booking_amount: Number(e.target.value) || undefined }))}
                      placeholder="50000"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={currentPromotion.description || ''}
                    onChange={(e) => setCurrentPromotion(prev => ({ ...prev!, description: e.target.value }))}
                    placeholder="Brief description of the promotion"
                    rows={2}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="terms">Terms & Conditions</Label>
                  <Textarea
                    id="terms"
                    value={currentPromotion.terms_conditions || ''}
                    onChange={(e) => setCurrentPromotion(prev => ({ ...prev!, terms_conditions: e.target.value }))}
                    placeholder="Terms and conditions apply"
                    rows={3}
                  />
                </div>

                <div className="flex items-center space-x-2">
                  <Switch
                    id="is-active"
                    checked={currentPromotion.is_active}
                    onCheckedChange={(checked) => setCurrentPromotion(prev => ({ ...prev!, is_active: checked }))}
                  />
                  <Label htmlFor="is-active">Active</Label>
                </div>

              </div>

              <div className="flex gap-2">
                <Button 
                  onClick={editingPromotion ? handleUpdatePromotion : handleCreatePromotion}
                  disabled={loading}
                  className="flex-1"
                >
                  {loading ? "Saving..." : (editingPromotion ? "Update Promotion" : "Create Promotion")}
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => setIsDialogOpen(false)}
                  disabled={loading}
                >
                  Cancel
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </CardHeader>

      <CardContent>
        {promotions.length === 0 ? (
          <div className="text-center py-8">
            <Tag className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">No promotions created yet.</p>
            <p className="text-sm text-muted-foreground">Create your first promotion to attract more bookings.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {promotions.map((promotion) => (
              <div key={promotion.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center gap-3">
                  {getPromotionTypeIcon(promotion.promotion_type)}
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-medium">{promotion.promotion_name}</h4>
                      <Badge variant={promotion.is_active ? "default" : "secondary"}>
                        {promotion.is_active ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {getPromotionDescription(promotion)}
                    </p>
                    {(promotion.valid_from || promotion.valid_until) && (
                      <p className="text-xs text-muted-foreground mt-1">
                        {promotion.valid_from && format(new Date(promotion.valid_from), "MMM d")} - 
                        {promotion.valid_until && format(new Date(promotion.valid_until), " MMM d, yyyy")}
                      </p>
                    )}
                    {promotion.current_usage_count !== undefined && promotion.max_usage_limit && (
                      <p className="text-xs text-muted-foreground">
                        Used: {promotion.current_usage_count}/{promotion.max_usage_limit}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => openEditDialog(promotion)}
                    disabled={loading}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDeletePromotion(promotion.id!)}
                    disabled={loading}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};