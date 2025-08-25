import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Search, Filter, X, Bookmark, MapPin, Home, Star } from 'lucide-react';
import { PropertyFilters as PropertyFiltersType } from '@/hooks/useProperties';
import { NIGERIAN_PROPERTY_TYPES } from '@/constants/propertyTypes';
import { NigerianLocationSearch } from '@/components/NigerianLocationSearch';
import { useMediaQuery } from '@/hooks/use-mobile';

interface AdvancedPropertyFiltersProps {
  filters: PropertyFiltersType;
  onFiltersChange: (filters: PropertyFiltersType) => void;
  onClearFilters: () => void;
  onSaveSearch?: (searchName: string, filters: PropertyFiltersType) => void;
  propertyCount?: number;
}

const LISTING_TYPES = [
  { value: 'rent', label: 'For Rent', icon: '🏠' },
  { value: 'buy', label: 'For Sale', icon: '🏢' },
  { value: 'rent-to-own', label: 'Rent-to-Own', icon: '🔄' },
  { value: 'pay-to-own', label: 'Pay-to-Own', icon: '💳' },
  { value: 'service-apartment', label: 'Service Apartment', icon: '🏨' }
];

const FURNISHING_OPTIONS = [
  { value: 'furnished', label: 'Furnished' },
  { value: 'semi-furnished', label: 'Semi-Furnished' },
  { value: 'unfurnished', label: 'Unfurnished' }
];

export const AdvancedPropertyFilters = ({ 
  filters, 
  onFiltersChange, 
  onClearFilters, 
  onSaveSearch,
  propertyCount = 0 
}: AdvancedPropertyFiltersProps) => {
  const isMobile = useMediaQuery("(max-width: 768px)");
  const [isExpanded, setIsExpanded] = useState(false);
  const [saveSearchOpen, setSaveSearchOpen] = useState(false);
  const [searchName, setSearchName] = useState('');
  const [priceRange, setPriceRange] = useState([
    filters.minPrice || 0,
    filters.maxPrice || 500000000
  ]);
  const [inspectionFeeRange, setInspectionFeeRange] = useState([
    filters.minInspectionFee || 0,
    filters.maxInspectionFee || 200000
  ]);

  // Handle listing type multi-select
  const selectedListingTypes = Array.isArray(filters.listingType) 
    ? filters.listingType 
    : filters.listingType ? [filters.listingType] : [];

  const handleListingTypeToggle = (type: string) => {
    const current = selectedListingTypes;
    const updated = current.includes(type)
      ? current.filter(t => t !== type)
      : [...current, type];
    
    onFiltersChange({ 
      ...filters, 
      listingType: updated.length === 0 ? undefined : updated 
    });
  };

  const handlePriceRangeChange = (range: number[]) => {
    setPriceRange(range);
    onFiltersChange({
      ...filters,
      minPrice: range[0] > 0 ? range[0] : undefined,
      maxPrice: range[1] < 500000000 ? range[1] : undefined,
    });
  };

  const handleInspectionFeeRangeChange = (range: number[]) => {
    setInspectionFeeRange(range);
    onFiltersChange({
      ...filters,
      minInspectionFee: range[0] > 0 ? range[0] : undefined,
      maxInspectionFee: range[1] < 200000 ? range[1] : undefined,
    });
  };

  const formatPrice = (price: number) => {
    if (price >= 1000000) {
      return `₦${(price / 1000000).toFixed(1)}M`;
    }
    if (price >= 1000) {
      return `₦${(price / 1000).toFixed(0)}K`;
    }
    return `₦${price}`;
  };

  const hasActiveFilters = Object.values(filters).some(value => {
    if (Array.isArray(value)) return value.length > 0;
    return value !== undefined;
  });

  const handleSaveSearch = () => {
    if (searchName.trim() && onSaveSearch) {
      onSaveSearch(searchName.trim(), filters);
      setSearchName('');
      setSaveSearchOpen(false);
    }
  };

  const FilterContent = () => (
    <div className="space-y-6">
      {/* Global Search Bar */}
      <div className="space-y-2">
        <Label htmlFor="search">Search Properties</Label>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <Input
            id="search"
            placeholder="e.g., '3 bedroom duplex in Abuja under 5M'"
            value={filters.searchQuery || ''}
            onChange={(e) => onFiltersChange({ ...filters, searchQuery: e.target.value || undefined })}
            className="pl-10"
          />
        </div>
      </div>

      {/* Location with Google Maps Integration */}
      <div className="space-y-2">
        <Label>Location</Label>
        <NigerianLocationSearch
          value={filters.location || ''}
          onChange={(value) => onFiltersChange({ ...filters, location: value || undefined })}
          placeholder="Search by city, state, neighborhood..."
          className="w-full"
        />
      </div>

      {/* Listing Type Multi-Select */}
      <div className="space-y-3">
        <Label>Listing Type</Label>
        <div className="flex flex-wrap gap-2">
          {LISTING_TYPES.map(type => (
            <Badge
              key={type.value}
              variant={selectedListingTypes.includes(type.value) ? "default" : "outline"}
              className="cursor-pointer hover:bg-primary/80 transition-colors"
              onClick={() => handleListingTypeToggle(type.value)}
            >
              {type.icon} {type.label}
            </Badge>
          ))}
        </div>
      </div>

      {/* Property Type */}
      <div className="space-y-2">
        <Label>Property Type</Label>
        <Select
          value={filters.propertyType || 'all'}
          onValueChange={(value) => onFiltersChange({ 
            ...filters, 
            propertyType: value === 'all' ? undefined : value 
          })}
        >
          <SelectTrigger>
            <SelectValue placeholder="All Types" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            {NIGERIAN_PROPERTY_TYPES.map(type => (
              <SelectItem key={type.value} value={type.value}>
                {type.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Price Range */}
      <div className="space-y-3">
        <Label>Price Range</Label>
        <div className="px-2">
          <Slider
            value={priceRange}
            onValueChange={handlePriceRangeChange}
            max={500000000}
            min={0}
            step={1000000}
            className="w-full"
          />
          <div className="flex justify-between text-sm text-muted-foreground mt-2">
            <span>{formatPrice(priceRange[0])}</span>
            <span>{formatPrice(priceRange[1])}</span>
          </div>
        </div>
      </div>

      {/* Bedrooms and Bathrooms */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Bedrooms</Label>
          <Select
            value={filters.bedrooms?.toString() || 'any'}
            onValueChange={(value) => onFiltersChange({ 
              ...filters, 
              bedrooms: value === 'any' ? undefined : parseInt(value) 
            })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Any" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="any">Any</SelectItem>
              {[1, 2, 3, 4, 5, 6].map(num => (
                <SelectItem key={num} value={num.toString()}>
                  {num}+ bed{num > 1 ? 's' : ''}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Bathrooms</Label>
          <Select
            value={filters.bathrooms?.toString() || 'any'}
            onValueChange={(value) => onFiltersChange({ 
              ...filters, 
              bathrooms: value === 'any' ? undefined : parseInt(value) 
            })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Any" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="any">Any</SelectItem>
              {[1, 2, 3, 4, 5].map(num => (
                <SelectItem key={num} value={num.toString()}>
                  {num}+ bath{num > 1 ? 's' : ''}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Furnishing */}
      <div className="space-y-2">
        <Label>Furnishing</Label>
        <Select
          value={filters.furnishing || 'all'}
          onValueChange={(value) => onFiltersChange({ 
            ...filters, 
            furnishing: value === 'all' ? undefined : value 
          })}
        >
          <SelectTrigger>
            <SelectValue placeholder="Any" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Any</SelectItem>
            {FURNISHING_OPTIONS.map(option => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Newly Built Toggle */}
      <div className="flex items-center justify-between">
        <Label htmlFor="newly-built">Newly Built Properties Only</Label>
        <Switch
          id="newly-built"
          checked={filters.isNewlyBuilt || false}
          onCheckedChange={(checked) => onFiltersChange({ 
            ...filters, 
            isNewlyBuilt: checked || undefined 
          })}
        />
      </div>

      {/* Inspection Fee Range */}
      <div className="space-y-3">
        <Label>Inspection Fee Range</Label>
        <div className="px-2">
          <Slider
            value={inspectionFeeRange}
            onValueChange={handleInspectionFeeRangeChange}
            max={200000}
            min={0}
            step={5000}
            className="w-full"
          />
          <div className="flex justify-between text-sm text-muted-foreground mt-2">
            <span>{formatPrice(inspectionFeeRange[0])}</span>
            <span>{formatPrice(inspectionFeeRange[1])}</span>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col gap-2 pt-4 border-t">
        <div className="flex gap-2">
          {hasActiveFilters && (
            <Button variant="outline" size="sm" onClick={onClearFilters} className="flex-1">
              <X className="h-4 w-4 mr-1" />
              Reset
            </Button>
          )}
          {onSaveSearch && hasActiveFilters && (
            <Dialog open={saveSearchOpen} onOpenChange={setSaveSearchOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm" className="flex-1">
                  <Bookmark className="h-4 w-4 mr-1" />
                  Save
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Save Search</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="search-name">Search Name</Label>
                    <Input
                      id="search-name"
                      placeholder="e.g., 'Lagos 3BR Apartments'"
                      value={searchName}
                      onChange={(e) => setSearchName(e.target.value)}
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button onClick={() => setSaveSearchOpen(false)} variant="outline" className="flex-1">
                      Cancel
                    </Button>
                    <Button onClick={handleSaveSearch} className="flex-1">
                      Save Search
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </div>
    </div>
  );

  if (isMobile) {
    return (
      <Card className="w-full">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Search className="h-5 w-5" />
              {propertyCount} Properties
            </CardTitle>
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" size="sm">
                  <Filter className="h-4 w-4 mr-1" />
                  Filters
                  {hasActiveFilters && (
                    <Badge variant="destructive" className="ml-2 h-5 w-5 p-0 flex items-center justify-center text-xs">
                      !
                    </Badge>
                  )}
                </Button>
              </SheetTrigger>
              <SheetContent side="bottom" className="h-[80vh]">
                <SheetHeader>
                  <SheetTitle>Property Filters</SheetTitle>
                  <SheetDescription>
                    Filter properties to find exactly what you're looking for
                  </SheetDescription>
                </SheetHeader>
                <div className="mt-6 overflow-y-auto h-full pb-20">
                  <FilterContent />
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="space-y-3">
            <NigerianLocationSearch
              value={filters.location || ''}
              onChange={(value) => onFiltersChange({ ...filters, location: value || undefined })}
              placeholder="Search location..."
              className="w-full"
            />
            {hasActiveFilters && (
              <div className="flex flex-wrap gap-2">
                {selectedListingTypes.map(type => {
                  const typeInfo = LISTING_TYPES.find(t => t.value === type);
                  return (
                    <Badge key={type} variant="secondary">
                      {typeInfo?.icon} {typeInfo?.label}
                    </Badge>
                  );
                })}
                {filters.propertyType && (
                  <Badge variant="secondary">
                    {NIGERIAN_PROPERTY_TYPES.find(t => t.value === filters.propertyType)?.label}
                  </Badge>
                )}
                {filters.minPrice && (
                  <Badge variant="secondary">
                    Min: {formatPrice(filters.minPrice)}
                  </Badge>
                )}
                {filters.maxPrice && (
                  <Badge variant="secondary">
                    Max: {formatPrice(filters.maxPrice)}
                  </Badge>
                )}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full sticky top-4">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Property Search
          </CardTitle>
          <div className="flex items-center gap-2">
            {hasActiveFilters && (
              <Button variant="outline" size="sm" onClick={onClearFilters}>
                <X className="h-4 w-4 mr-1" />
                Clear All
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsExpanded(!isExpanded)}
            >
              <Filter className="h-4 w-4 mr-1" />
              {isExpanded ? 'Hide' : 'Show'} Filters
              {hasActiveFilters && !isExpanded && (
                <Badge variant="destructive" className="ml-2 h-5 w-5 p-0 flex items-center justify-center text-xs">
                  !
                </Badge>
              )}
            </Button>
          </div>
        </div>
        {!isExpanded && propertyCount > 0 && (
          <p className="text-sm text-muted-foreground">
            {propertyCount} properties found
          </p>
        )}
      </CardHeader>

      {isExpanded && (
        <CardContent>
          <FilterContent />
        </CardContent>
      )}
    </Card>
  );
};