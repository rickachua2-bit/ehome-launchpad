import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MapPin, Building, Package, Truck, Shield } from 'lucide-react';
import { DocumentUpload } from './DocumentUpload';
import { useDocumentUpload } from '@/hooks/useDocumentUpload';

interface RoleSpecificFieldsProps {
  role: string;
  formData: any;
  handleInputChange: (field: string, value: any) => void;
  documents?: any[];
  requiredDocuments?: any[];
  uploading?: boolean;
  onAddDocument?: (file: File, type: string) => void;
  onRemoveDocument?: (id: string) => void;
}

export const RoleSpecificSignupFields = ({ 
  role, 
  formData, 
  handleInputChange, 
  documents = [], 
  requiredDocuments = [], 
  uploading = false, 
  onAddDocument, 
  onRemoveDocument 
}: RoleSpecificFieldsProps) => {
  const documentUpload = useDocumentUpload();
  if (role === 'end_user') {
    return (
      <>
        <div className="space-y-2">
          <Label htmlFor="phone" className="text-sm font-medium text-foreground">
            Phone Number
          </Label>
          <Input
            id="phone"
            type="tel"
            placeholder="e.g., +234 801 234 5678"
            value={formData.phone}
            onChange={(e) => handleInputChange('phone', e.target.value)}
            className="h-12 text-base border-2 focus:border-primary rounded-lg"
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="preferred_location" className="text-sm font-medium text-foreground">
            Preferred Location
          </Label>
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              id="preferred_location"
              type="text"
              placeholder="e.g., Lagos, Nigeria"
              value={formData.preferred_location}
              onChange={(e) => handleInputChange('preferred_location', e.target.value)}
              className="pl-11 h-12 text-base border-2 focus:border-primary rounded-lg"
              required
            />
          </div>
        </div>
      </>
    );
  }

  if (role === 'agent' || role === 'developer') {
    const docRequirements = documentUpload.getRequiredDocuments(role);
    return (
      <>
        <div className="space-y-2">
          <Label htmlFor="company_name" className="text-sm font-medium text-foreground">
            Company/Agency Name
          </Label>
          <div className="relative">
            <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              id="company_name"
              type="text"
              placeholder="Your company name"
              value={formData.company_name}
              onChange={(e) => handleInputChange('company_name', e.target.value)}
              className="pl-11 h-12 text-base border-2 focus:border-primary rounded-lg"
              required
            />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="registration_number" className="text-sm font-medium text-foreground">
            Registration Number (Optional)
          </Label>
          <Input
            id="registration_number"
            type="text"
            placeholder="RC123456"
            value={formData.registration_number}
            onChange={(e) => handleInputChange('registration_number', e.target.value)}
            className="h-12 text-base border-2 focus:border-primary rounded-lg"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="phone" className="text-sm font-medium text-foreground">
            Phone Number
          </Label>
          <Input
            id="phone"
            type="tel"
            placeholder="e.g., +234 801 234 5678"
            value={formData.phone}
            onChange={(e) => handleInputChange('phone', e.target.value)}
            className="h-12 text-base border-2 focus:border-primary rounded-lg"
            required
          />
        </div>
        
        <DocumentUpload
          documents={documents}
          requiredDocuments={docRequirements}
          uploading={uploading}
          onAddDocument={onAddDocument || documentUpload.addDocument}
          onRemoveDocument={onRemoveDocument || documentUpload.removeDocument}
        />
      </>
    );
  }

  if (role === 'vendor') {
    const docRequirements = documentUpload.getRequiredDocuments(role);
    return (
      <>
        <div className="space-y-2">
          <Label htmlFor="company_name" className="text-sm font-medium text-foreground">
            Store/Brand Name
          </Label>
          <div className="relative">
            <Package className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              id="company_name"
              type="text"
              placeholder="Your store name"
              value={formData.company_name}
              onChange={(e) => handleInputChange('company_name', e.target.value)}
              className="pl-11 h-12 text-base border-2 focus:border-primary rounded-lg"
              required
            />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="business_type" className="text-sm font-medium text-foreground">
            Business Type
          </Label>
          <Select value={formData.business_type} onValueChange={(value) => handleInputChange('business_type', value)}>
            <SelectTrigger className="h-12 border-2 focus:border-primary rounded-lg">
              <SelectValue placeholder="Select business type" />
            </SelectTrigger>
            <SelectContent className="bg-card border border-border shadow-lg z-50">
              <SelectItem value="Furniture">Furniture</SelectItem>
              <SelectItem value="Electronics">Electronics</SelectItem>
              <SelectItem value="Home Decor">Home Decor</SelectItem>
              <SelectItem value="Appliances">Appliances</SelectItem>
              <SelectItem value="Kitchenware">Kitchenware</SelectItem>
              <SelectItem value="Textiles">Textiles</SelectItem>
              <SelectItem value="Other">Other</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="phone" className="text-sm font-medium text-foreground">
            Phone Number
          </Label>
          <Input
            id="phone"
            type="tel"
            placeholder="e.g., +234 801 234 5678"
            value={formData.phone}
            onChange={(e) => handleInputChange('phone', e.target.value)}
            className="h-12 text-base border-2 focus:border-primary rounded-lg"
            required
          />
        </div>

        <DocumentUpload
          documents={documents}
          requiredDocuments={docRequirements}
          uploading={uploading}
          onAddDocument={onAddDocument || documentUpload.addDocument}
          onRemoveDocument={onRemoveDocument || documentUpload.removeDocument}
        />
      </>
    );
  }

  if (role === 'logistics_provider') {
    const docRequirements = documentUpload.getRequiredDocuments(role);
    return (
      <>
        <div className="space-y-2">
          <Label htmlFor="company_name" className="text-sm font-medium text-foreground">
            Company/Business Name
          </Label>
          <div className="relative">
            <Truck className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              id="company_name"
              type="text"
              placeholder="Your logistics company"
              value={formData.company_name}
              onChange={(e) => handleInputChange('company_name', e.target.value)}
              className="pl-11 h-12 text-base border-2 focus:border-primary rounded-lg"
              required
            />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="fleet_size" className="text-sm font-medium text-foreground">
              Fleet Size
            </Label>
            <Input
              id="fleet_size"
              type="number"
              placeholder="Number of vehicles"
              value={formData.fleet_size}
              onChange={(e) => handleInputChange('fleet_size', parseInt(e.target.value) || 0)}
              className="h-12 text-base border-2 focus:border-primary rounded-lg"
              required
              min="1"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="vehicle_types" className="text-sm font-medium text-foreground">
              Vehicle Types
            </Label>
            <Select value={formData.vehicle_types?.[0] || ''} onValueChange={(value) => handleInputChange('vehicle_types', [value])}>
              <SelectTrigger className="h-12 border-2 focus:border-primary rounded-lg">
                <SelectValue placeholder="Select vehicle type" />
              </SelectTrigger>
              <SelectContent className="bg-card border border-border shadow-lg z-50">
                <SelectItem value="Van">Van</SelectItem>
                <SelectItem value="Truck">Truck</SelectItem>
                <SelectItem value="Bike">Bike</SelectItem>
                <SelectItem value="Car">Car</SelectItem>
                <SelectItem value="Pickup">Pickup Truck</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="phone" className="text-sm font-medium text-foreground">
            Phone Number
          </Label>
          <Input
            id="phone"
            type="tel"
            placeholder="e.g., +234 801 234 5678"
            value={formData.phone}
            onChange={(e) => handleInputChange('phone', e.target.value)}
            className="h-12 text-base border-2 focus:border-primary rounded-lg"
            required
          />
        </div>

        <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            <div className="h-2 w-2 bg-blue-500 rounded-full"></div>
            <span className="text-sm font-medium text-blue-800">Tier 1 Signup</span>
          </div>
          <p className="text-sm text-blue-700">
            You'll start with Tier 1 access (up to 2 vehicles, basic features). 
            Upload additional documents later to upgrade to higher tiers with more benefits.
          </p>
        </div>
      </>
    );
  }

  if (role === 'admin') {
    return (
      <div className="space-y-2">
        <Label htmlFor="invite_code" className="text-sm font-medium text-foreground">
          Admin Invite Code
        </Label>
        <div className="relative">
          <Shield className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input
            id="invite_code"
            type="text"
            placeholder="Enter your invite code"
            value={formData.invite_code}
            onChange={(e) => handleInputChange('invite_code', e.target.value)}
            className="pl-11 h-12 text-base border-2 focus:border-primary rounded-lg"
            required
          />
        </div>
      </div>
    );
  }

  return null;
};