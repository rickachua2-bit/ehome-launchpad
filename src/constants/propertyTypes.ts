// Comprehensive property types for the Nigerian real estate market
export interface PropertyType {
  value: string;
  label: string;
  category: 'residential' | 'commercial' | 'land';
  popular?: boolean;
  description?: string;
}

export const NIGERIAN_PROPERTY_TYPES: PropertyType[] = [
  // Residential Properties
  {
    value: 'apartment',
    label: 'Apartment/Flat',
    category: 'residential',
    popular: true,
    description: 'Multi-unit residential building with shared facilities'
  },
  {
    value: 'bungalow',
    label: 'Bungalow',
    category: 'residential',
    popular: true,
    description: 'Single-story detached house'
  },
  {
    value: 'duplex',
    label: 'Duplex',
    category: 'residential',
    popular: true,
    description: 'Two-story house or side-by-side units'
  },
  {
    value: 'terrace',
    label: 'Terrace/Townhouse',
    category: 'residential',
    popular: true,
    description: 'Row house sharing walls with adjacent properties'
  },
  {
    value: 'detached_house',
    label: 'Detached House',
    category: 'residential',
    popular: true,
    description: 'Standalone single-family house'
  },
  {
    value: 'semi_detached',
    label: 'Semi-Detached House',
    category: 'residential',
    popular: true,
    description: 'House sharing one wall with neighboring property'
  },
  {
    value: 'mansion',
    label: 'Mansion/Villa',
    category: 'residential',
    popular: false,
    description: 'Large luxury residential property'
  },
  {
    value: 'penthouse',
    label: 'Penthouse',
    category: 'residential',
    popular: false,
    description: 'Top-floor luxury apartment with premium amenities'
  },
  {
    value: 'studio',
    label: 'Studio Apartment',
    category: 'residential',
    popular: true,
    description: 'Single-room apartment with combined living and sleeping area'
  },
  {
    value: 'self_contained',
    label: 'Self-Contained/Mini Flat',
    category: 'residential',
    popular: true,
    description: 'Compact apartment with private kitchen and bathroom'
  },
  {
    value: 'boys_quarter',
    label: 'Boys\' Quarter/BQ',
    category: 'residential',
    popular: true,
    description: 'Servant quarters, typically smaller residential units'
  },
  {
    value: 'maisonette',
    label: 'Maisonette',
    category: 'residential',
    popular: false,
    description: 'Two-floor apartment with internal staircase'
  },
  
  // Commercial Properties
  {
    value: 'office_space',
    label: 'Office Space',
    category: 'commercial',
    popular: true,
    description: 'Commercial space for business operations'
  },
  {
    value: 'shop',
    label: 'Shop/Store',
    category: 'commercial',
    popular: true,
    description: 'Retail commercial space'
  },
  {
    value: 'warehouse',
    label: 'Warehouse',
    category: 'commercial',
    popular: true,
    description: 'Large storage and distribution facility'
  },
  {
    value: 'plaza',
    label: 'Shopping Plaza/Mall',
    category: 'commercial',
    popular: false,
    description: 'Multi-tenant retail complex'
  },
  {
    value: 'hotel',
    label: 'Hotel/Lodge',
    category: 'commercial',
    popular: false,
    description: 'Hospitality accommodation facility'
  },
  {
    value: 'restaurant',
    label: 'Restaurant/Eatery',
    category: 'commercial',
    popular: true,
    description: 'Food service commercial space'
  },
  {
    value: 'filling_station',
    label: 'Filling Station',
    category: 'commercial',
    popular: false,
    description: 'Fuel service station'
  },
  {
    value: 'event_center',
    label: 'Event Center/Hall',
    category: 'commercial',
    popular: true,
    description: 'Venue for events and gatherings'
  },
  
  // Land Properties
  {
    value: 'residential_land',
    label: 'Residential Land',
    category: 'land',
    popular: true,
    description: 'Land designated for residential development'
  },
  {
    value: 'commercial_land',
    label: 'Commercial Land',
    category: 'land',
    popular: true,
    description: 'Land designated for commercial development'
  },
  {
    value: 'mixed_use_land',
    label: 'Mixed-Use Land',
    category: 'land',
    popular: true,
    description: 'Land for combined residential and commercial use'
  },
  {
    value: 'agricultural_land',
    label: 'Agricultural Land/Farm',
    category: 'land',
    popular: true,
    description: 'Land for farming and agricultural purposes'
  },
  {
    value: 'industrial_land',
    label: 'Industrial Land',
    category: 'land',
    popular: false,
    description: 'Land designated for industrial development'
  }
];

// Property types grouped by category for easier filtering
export const PROPERTY_TYPES_BY_CATEGORY = {
  residential: NIGERIAN_PROPERTY_TYPES.filter(type => type.category === 'residential'),
  commercial: NIGERIAN_PROPERTY_TYPES.filter(type => type.category === 'commercial'),
  land: NIGERIAN_PROPERTY_TYPES.filter(type => type.category === 'land')
};

// Popular property types for quick filters
export const POPULAR_PROPERTY_TYPES = NIGERIAN_PROPERTY_TYPES.filter(type => type.popular);

// Helper function to get property type label by value
export const getPropertyTypeLabel = (value: string): string => {
  const propertyType = NIGERIAN_PROPERTY_TYPES.find(type => type.value === value);
  return propertyType?.label || value;
};

// Helper function to get property type category by value
export const getPropertyTypeCategory = (value: string): string => {
  const propertyType = NIGERIAN_PROPERTY_TYPES.find(type => type.value === value);
  return propertyType?.category || 'residential';
};

// All property types as simple options for select components
export const PROPERTY_TYPE_OPTIONS = [
  { value: 'all', label: 'All Property Types' },
  ...NIGERIAN_PROPERTY_TYPES.map(type => ({
    value: type.value,
    label: type.label
  }))
];