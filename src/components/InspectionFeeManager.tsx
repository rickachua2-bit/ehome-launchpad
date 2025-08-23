import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Calendar, DollarSign, Edit, MapPin, Save, X } from "lucide-react";
import { useInspections } from "@/hooks/useInspections";
import { useProperties } from "@/hooks/useProperties";
import { toast } from "@/hooks/use-toast";

interface Property {
  id: string;
  title: string;
  location: string;
  price: number;
  images: string[];
}

export const InspectionFeeManager = () => {
  const { inspectionFees, setPropertyInspectionFee, loading } = useInspections();
  const { properties } = useProperties();
  const [editingFee, setEditingFee] = useState<string | null>(null);
  const [feeAmount, setFeeAmount] = useState<string>('');
  const [selectedProperty, setSelectedProperty] = useState<string>('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const propertiesWithFees = properties?.map(property => {
    const fee = inspectionFees.find(f => f.property_id === property.id);
    return {
      ...property,
      inspectionFee: fee
    };
  }) || [];

  const handleSaveFee = async (propertyId: string) => {
    if (!feeAmount || parseFloat(feeAmount) <= 0) {
      toast({
        title: "Invalid Amount",
        description: "Please enter a valid inspection fee amount",
        variant: "destructive",
      });
      return;
    }

    try {
      await setPropertyInspectionFee(propertyId, parseFloat(feeAmount));
      setEditingFee(null);
      setFeeAmount('');
    } catch (error) {
      // Error is already handled in the hook
    }
  };

  const handleEditFee = (propertyId: string, currentAmount?: number) => {
    setEditingFee(propertyId);
    setFeeAmount(currentAmount?.toString() || '');
  };

  const handleAddNewFee = async () => {
    if (!selectedProperty || !feeAmount || parseFloat(feeAmount) <= 0) {
      toast({
        title: "Invalid Input",
        description: "Please select a property and enter a valid fee amount",
        variant: "destructive",
      });
      return;
    }

    try {
      await setPropertyInspectionFee(selectedProperty, parseFloat(feeAmount));
      setIsDialogOpen(false);
      setSelectedProperty('');
      setFeeAmount('');
    } catch (error) {
      // Error is already handled in the hook
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN'
    }).format(amount);
  };

  const propertiesWithoutFees = properties?.filter(
    property => !inspectionFees.some(fee => fee.property_id === property.id)
  ) || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Inspection Fees</h2>
          <p className="text-muted-foreground">Manage inspection fees for your properties</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <DollarSign className="w-4 h-4 mr-2" />
              Set Inspection Fee
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Set Inspection Fee</DialogTitle>
              <DialogDescription>
                Set an inspection fee for one of your properties
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="property">Select Property</Label>
                <select
                  id="property"
                  value={selectedProperty}
                  onChange={(e) => setSelectedProperty(e.target.value)}
                  className="w-full mt-1 p-2 border border-input rounded-md bg-background"
                >
                  <option value="">Choose a property</option>
                  {propertiesWithoutFees.map((property) => (
                    <option key={property.id} value={property.id}>
                      {property.title} - {property.location}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="fee">Inspection Fee (NGN)</Label>
                <Input
                  id="fee"
                  type="number"
                  value={feeAmount}
                  onChange={(e) => setFeeAmount(e.target.value)}
                  placeholder="Enter fee amount"
                  min="0"
                  step="1000"
                />
              </div>
              <Button onClick={handleAddNewFee} className="w-full" disabled={loading}>
                {loading ? "Saving..." : "Set Fee"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {propertiesWithFees.map((property) => (
          <Card key={property.id} className="overflow-hidden">
            <div className="aspect-video relative">
              <img
                src={property.images?.[0] || "/placeholder.svg"}
                alt={property.title}
                className="w-full h-full object-cover"
              />
              {property.inspectionFee && (
                <Badge className="absolute top-2 right-2 bg-primary text-primary-foreground">
                  {formatCurrency(property.inspectionFee.fee_amount)}
                </Badge>
              )}
            </div>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg line-clamp-1">{property.title}</CardTitle>
              <div className="flex items-center text-sm text-muted-foreground">
                <MapPin className="w-4 h-4 mr-1" />
                {property.location}
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Property Price:</span>
                  <span className="font-semibold">{formatCurrency(property.price)}</span>
                </div>
                
                {property.inspectionFee ? (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Inspection Fee:</span>
                      {editingFee === property.id ? (
                        <div className="flex items-center gap-2">
                          <Input
                            type="number"
                            value={feeAmount}
                            onChange={(e) => setFeeAmount(e.target.value)}
                            className="w-20 h-8 text-sm"
                            min="0"
                          />
                          <Button 
                            size="sm" 
                            onClick={() => handleSaveFee(property.id)}
                            disabled={loading}
                          >
                            <Save className="w-3 h-3" />
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => {
                              setEditingFee(null);
                              setFeeAmount('');
                            }}
                          >
                            <X className="w-3 h-3" />
                          </Button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-primary">
                            {formatCurrency(property.inspectionFee.fee_amount)}
                          </span>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleEditFee(property.id, property.inspectionFee?.fee_amount)}
                          >
                            <Edit className="w-3 h-3" />
                          </Button>
                        </div>
                      )}
                    </div>
                    <Badge variant="secondary" className="text-xs">
                      Active since {new Date(property.inspectionFee.created_at).toLocaleDateString()}
                    </Badge>
                  </div>
                ) : (
                  <Button
                    onClick={() => handleEditFee(property.id)}
                    variant="outline"
                    size="sm"
                    className="w-full"
                  >
                    <DollarSign className="w-4 h-4 mr-2" />
                    Set Inspection Fee
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {propertiesWithFees.length === 0 && (
        <Card>
          <CardContent className="text-center py-8">
            <Calendar className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-semibold mb-2">No Properties Found</h3>
            <p className="text-muted-foreground mb-4">
              You need to have properties listed before you can set inspection fees.
            </p>
            <Button variant="outline">Add Your First Property</Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
};