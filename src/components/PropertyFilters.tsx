import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Search, Filter, X } from 'lucide-react';
import { PropertyFilters as PropertyFiltersType } from '@/hooks/useProperties';

interface PropertyFiltersProps {
  filters: PropertyFiltersType;
  onFiltersChange: (filters: PropertyFiltersType) => void;
  onClearFilters: () => void;
}

export const PropertyFilters = ({ filters, onFiltersChange, onClearFilters }: PropertyFiltersProps) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [priceRange, setPriceRange] = useState([
    filters.minPrice || 0,
    filters.maxPrice || 200000000
  ]);

  const handleLocationChange = (location: string) => {
    onFiltersChange({ ...filters, location: location || undefined });
  };

  const handlePropertyTypeChange = (propertyType: string) => {
    onFiltersChange({ ...filters, propertyType: propertyType === 'all' ? undefined : propertyType });
  };

  const handleAvailabilityChange = (availability: string) => {
    onFiltersChange({ ...filters, availability: availability === 'all' ? undefined : availability });
  };

  const handleBedroomsChange = (bedrooms: string) => {
    onFiltersChange({ ...filters, bedrooms: bedrooms === 'any' ? undefined : parseInt(bedrooms) });
  };

  const handleBathroomsChange = (bathrooms: string) => {
    onFiltersChange({ ...filters, bathrooms: bathrooms === 'any' ? undefined : parseInt(bathrooms) });
  };

  const handlePriceRangeChange = (range: number[]) => {
    setPriceRange(range);
    onFiltersChange({
      ...filters,
      minPrice: range[0] > 0 ? range[0] : undefined,
      maxPrice: range[1] < 200000000 ? range[1] : undefined,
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

  const hasActiveFilters = Object.values(filters).some(value => value !== undefined);

  return (
    <Card className="w-full">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Search Properties
          </CardTitle>
          <div className="flex items-center gap-2">
            {hasActiveFilters && (
              <Button variant="outline" size="sm" onClick={onClearFilters}>
                <X className="h-4 w-4 mr-1" />
                Clear
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsExpanded(!isExpanded)}
            >
              <Filter className="h-4 w-4 mr-1" />
              Filters
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Location Search */}
        <div className="space-y-2">
          <Label htmlFor="location">Location</Label>
          <Input
            id="location"
            placeholder="Enter city, area, or neighborhood..."
            value={filters.location || ''}
            onChange={(e) => handleLocationChange(e.target.value)}
          />
        </div>

        {/* Quick Filters */}
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <Label>Property Type</Label>
            <Select
              value={filters.propertyType || 'all'}
              onValueChange={handlePropertyTypeChange}
            >
              <SelectTrigger>
                <SelectValue placeholder="All Types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="house">House</SelectItem>
                <SelectItem value="apartment">Apartment</SelectItem>
                <SelectItem value="land">Land</SelectItem>
                <SelectItem value="commercial">Commercial</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Listing Type</Label>
            <Select
              value={filters.availability || 'all'}
              onValueChange={handleAvailabilityChange}
            >
              <SelectTrigger>
                <SelectValue placeholder="All Types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="for_rent">🏠 For Rent</SelectItem>
                <SelectItem value="for_sale">🏢 For Sale</SelectItem>
                <SelectItem value="rent_to_own">🔄 Rent-to-Own</SelectItem>
                <SelectItem value="pay_to_own">💳 Pay-to-Own</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Expanded Filters */}
        {isExpanded && (
          <div className="space-y-4 pt-4 border-t">
            {/* Trust Badge Filter */}
            <div className="space-y-2">
              <Label>Agent Trust Level</Label>
              <Select
                value={filters.agentTrustLevel || 'all'}
                onValueChange={(value) => onFiltersChange({ 
                  ...filters, 
                  agentTrustLevel: value === 'all' ? undefined : value 
                })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All Agents" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Agents</SelectItem>
                  <SelectItem value="trusted">Trusted Agents Only</SelectItem>
                  <SelectItem value="platinum">Platinum & Above</SelectItem>
                  <SelectItem value="gold">Gold & Above</SelectItem>
                  <SelectItem value="silver">Silver & Above</SelectItem>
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
                  max={200000000}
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
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Bedrooms</Label>
                <Select
                  value={filters.bedrooms?.toString() || 'any'}
                  onValueChange={handleBedroomsChange}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Any" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="any">Any</SelectItem>
                    <SelectItem value="1">1+</SelectItem>
                    <SelectItem value="2">2+</SelectItem>
                    <SelectItem value="3">3+</SelectItem>
                    <SelectItem value="4">4+</SelectItem>
                    <SelectItem value="5">5+</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Bathrooms</Label>
                <Select
                  value={filters.bathrooms?.toString() || 'any'}
                  onValueChange={handleBathroomsChange}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Any" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="any">Any</SelectItem>
                    <SelectItem value="1">1+</SelectItem>
                    <SelectItem value="2">2+</SelectItem>
                    <SelectItem value="3">3+</SelectItem>
                    <SelectItem value="4">4+</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};