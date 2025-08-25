import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Search, 
  MapPin, 
  Home, 
  Building2, 
  Car, 
  Shield, 
  Star,
  Filter,
  Heart,
  Bath,
  Bed,
  Maximize,
  CheckCircle,
  ArrowRight,
  TrendingUp,
  Users,
  Award,
  Clock
} from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import property1 from '@/assets/property-1.jpg';
import property2 from '@/assets/property-2.jpg';
import property3 from '@/assets/property-3.jpg';

const Marketplace = () => {
  const [searchParams] = useSearchParams();
  
  const [searchLocation, setSearchLocation] = useState('');
  const [priceRange, setPriceRange] = useState('');
  const [propertyType, setPropertyType] = useState('');
  const [transactionType, setTransactionType] = useState('');
  const [isVerifiedOnly, setIsVerifiedOnly] = useState(false);

  // Handle URL parameters
  useEffect(() => {
    const typeParam = searchParams.get('type');
    if (typeParam) {
      setTransactionType(typeParam);
    }
  }, [searchParams]);

  // Nigerian States and Major Cities
  const nigerianLocations = [
    // FCT and States
    { value: 'abuja-fct', label: 'Abuja (FCT)', type: 'state' },
    { value: 'abia', label: 'Abia State', type: 'state' },
    { value: 'adamawa', label: 'Adamawa State', type: 'state' },
    { value: 'akwa-ibom', label: 'Akwa Ibom State', type: 'state' },
    { value: 'anambra', label: 'Anambra State', type: 'state' },
    { value: 'bauchi', label: 'Bauchi State', type: 'state' },
    { value: 'bayelsa', label: 'Bayelsa State', type: 'state' },
    { value: 'benue', label: 'Benue State', type: 'state' },
    { value: 'borno', label: 'Borno State', type: 'state' },
    { value: 'cross-river', label: 'Cross River State', type: 'state' },
    { value: 'delta', label: 'Delta State', type: 'state' },
    { value: 'ebonyi', label: 'Ebonyi State', type: 'state' },
    { value: 'edo', label: 'Edo State', type: 'state' },
    { value: 'ekiti', label: 'Ekiti State', type: 'state' },
    { value: 'enugu', label: 'Enugu State', type: 'state' },
    { value: 'gombe', label: 'Gombe State', type: 'state' },
    { value: 'imo', label: 'Imo State', type: 'state' },
    { value: 'jigawa', label: 'Jigawa State', type: 'state' },
    { value: 'kaduna', label: 'Kaduna State', type: 'state' },
    { value: 'kano', label: 'Kano State', type: 'state' },
    { value: 'katsina', label: 'Katsina State', type: 'state' },
    { value: 'kebbi', label: 'Kebbi State', type: 'state' },
    { value: 'kogi', label: 'Kogi State', type: 'state' },
    { value: 'kwara', label: 'Kwara State', type: 'state' },
    { value: 'lagos', label: 'Lagos State', type: 'state' },
    { value: 'nasarawa', label: 'Nasarawa State', type: 'state' },
    { value: 'niger', label: 'Niger State', type: 'state' },
    { value: 'ogun', label: 'Ogun State', type: 'state' },
    { value: 'ondo', label: 'Ondo State', type: 'state' },
    { value: 'osun', label: 'Osun State', type: 'state' },
    { value: 'oyo', label: 'Oyo State', type: 'state' },
    { value: 'plateau', label: 'Plateau State', type: 'state' },
    { value: 'rivers', label: 'Rivers State', type: 'state' },
    { value: 'sokoto', label: 'Sokoto State', type: 'state' },
    { value: 'taraba', label: 'Taraba State', type: 'state' },
    { value: 'yobe', label: 'Yobe State', type: 'state' },
    { value: 'zamfara', label: 'Zamfara State', type: 'state' },
    
    // Major Cities
    { value: 'lagos-island', label: 'Lagos Island', type: 'city', state: 'Lagos' },
    { value: 'victoria-island', label: 'Victoria Island', type: 'city', state: 'Lagos' },
    { value: 'ikoyi', label: 'Ikoyi', type: 'city', state: 'Lagos' },
    { value: 'lekki', label: 'Lekki', type: 'city', state: 'Lagos' },
    { value: 'ikeja', label: 'Ikeja', type: 'city', state: 'Lagos' },
    { value: 'surulere', label: 'Surulere', type: 'city', state: 'Lagos' },
    { value: 'yaba', label: 'Yaba', type: 'city', state: 'Lagos' },
    { value: 'mainland-lagos', label: 'Lagos Mainland', type: 'city', state: 'Lagos' },
    
    { value: 'garki', label: 'Garki', type: 'city', state: 'FCT' },
    { value: 'wuse', label: 'Wuse', type: 'city', state: 'FCT' },
    { value: 'maitama', label: 'Maitama', type: 'city', state: 'FCT' },
    { value: 'asokoro', label: 'Asokoro', type: 'city', state: 'FCT' },
    { value: 'gwarimpa', label: 'Gwarimpa', type: 'city', state: 'FCT' },
    { value: 'kubwa', label: 'Kubwa', type: 'city', state: 'FCT' },
    
    { value: 'port-harcourt', label: 'Port Harcourt', type: 'city', state: 'Rivers' },
    { value: 'obio-akpor', label: 'Obio-Akpor', type: 'city', state: 'Rivers' },
    
    { value: 'kano-city', label: 'Kano City', type: 'city', state: 'Kano' },
    { value: 'ibadan', label: 'Ibadan', type: 'city', state: 'Oyo' },
    { value: 'kaduna-city', label: 'Kaduna City', type: 'city', state: 'Kaduna' },
    { value: 'jos', label: 'Jos', type: 'city', state: 'Plateau' },
    { value: 'benin-city', label: 'Benin City', type: 'city', state: 'Edo' },
    { value: 'maiduguri', label: 'Maiduguri', type: 'city', state: 'Borno' },
    { value: 'zaria', label: 'Zaria', type: 'city', state: 'Kaduna' },
    { value: 'aba', label: 'Aba', type: 'city', state: 'Abia' },
    { value: 'ilorin', label: 'Ilorin', type: 'city', state: 'Kwara' },
    { value: 'onitsha', label: 'Onitsha', type: 'city', state: 'Anambra' },
    { value: 'warri', label: 'Warri', type: 'city', state: 'Delta' },
    { value: 'okene', label: 'Okene', type: 'city', state: 'Kogi' },
    { value: 'calabar', label: 'Calabar', type: 'city', state: 'Cross River' },
    { value: 'uyo', label: 'Uyo', type: 'city', state: 'Akwa Ibom' },
    { value: 'enugu-city', label: 'Enugu', type: 'city', state: 'Enugu' },
    { value: 'abeokuta', label: 'Abeokuta', type: 'city', state: 'Ogun' },
    { value: 'akure', label: 'Akure', type: 'city', state: 'Ondo' },
    { value: 'osogbo', label: 'Osogbo', type: 'city', state: 'Osun' },
    { value: 'owerri', label: 'Owerri', type: 'city', state: 'Imo' },
    { value: 'abakaliki', label: 'Abakaliki', type: 'city', state: 'Ebonyi' },
    { value: 'yenagoa', label: 'Yenagoa', type: 'city', state: 'Bayelsa' }
  ];

  const featuredProperties = [
    {
      id: 1,
      image: property1,
      price: '₦75,000,000',
      title: 'Luxury 4-Bedroom Duplex',
      location: 'Lekki Phase 1, Lagos',
      type: 'House',
      transactionType: 'sale',
      beds: 4,
      baths: 3,
      sqft: '350 sqm',
      isVerified: true,
      rating: 4.8,
      agent: 'PropertyPro Homes',
      features: ['Swimming Pool', 'Generator', 'Security']
    },
    {
      id: 2,
      image: property2,
      price: '₦2,500,000/year',
      title: 'Modern 2-Bedroom Service Apartment',
      location: 'Victoria Island, Lagos',
      type: 'Service Apartment',
      transactionType: 'rent',
      beds: 2,
      baths: 2,
      sqft: '120 sqm',
      isVerified: true,
      rating: 4.6,
      agent: 'Elite Properties',
      features: ['Gym', 'Elevator', 'Parking', 'Housekeeping', '24/7 Security']
    },
    {
      id: 3,
      image: property3,
      price: '₦120,000,000',
      title: 'Oceanview 5-Bedroom Villa',
      location: 'Banana Island, Lagos',
      type: 'Villa',
      transactionType: 'rent-to-own',
      beds: 5,
      baths: 4,
      sqft: '500 sqm',
      isVerified: true,
      rating: 4.9,
      agent: 'Luxury Living Co.',
      features: ['Ocean View', 'Private Beach', 'Helipad']
    },
    {
      id: 4,
      image: property1,
      price: '₦450,000/month',
      title: 'Contemporary 3-Bedroom Flat',
      location: 'Ikoyi, Lagos',
      type: 'Apartment',
      transactionType: 'pay-to-own',
      beds: 3,
      baths: 2,
      sqft: '180 sqm',
      isVerified: true,
      rating: 4.5,
      agent: 'Prime Estates',
      features: ['Balcony', 'Study Room', 'BQ']
    },
    {
      id: 5,
      image: property2,
      price: '₦35,000,000',
      title: 'Family House with BQ',
      location: 'Gbagada, Lagos',
      type: 'House',
      transactionType: 'sale',
      beds: 4,
      baths: 3,
      sqft: '280 sqm',
      isVerified: false,
      rating: 4.2,
      agent: 'Home Solutions',
      features: ['BQ', 'Compound', 'Gated Estate']
    },
    {
      id: 6,
      image: property3,
      price: '₦1,800,000/year',
      title: 'Premium Service Apartment',
      location: 'Surulere, Lagos',
      type: 'Service Apartment',
      transactionType: 'rent-to-own',
      beds: 2,
      baths: 2,
      sqft: '150 sqm',
      isVerified: true,
      rating: 4.3,
      agent: 'Value Homes',
      features: ['Terrace', 'Parking', 'Security', 'Furnished', 'WiFi']
    }
  ];

  const aiRecommendations = featuredProperties.slice(0, 3);

  // Filter properties based on current filters
  const filteredProperties = featuredProperties.filter(property => {
    const matchesLocation = !searchLocation || 
      property.location.toLowerCase().includes(searchLocation.toLowerCase());
    
    const matchesType = !transactionType || property.transactionType === transactionType;
    
    const matchesPriceRange = !priceRange || (() => {
      // Price filtering logic would go here
      return true; // For now, return all
    })();
    
    const matchesPropertyType = !propertyType || property.type.toLowerCase().includes(propertyType.toLowerCase());
    
    const matchesVerified = !isVerifiedOnly || property.isVerified;
    
    return matchesLocation && matchesType && matchesPriceRange && matchesPropertyType && matchesVerified;
  });

  const quickStats = [
    { label: 'Properties Listed', value: '50,000+', icon: Home },
    { label: 'Happy Customers', value: '25,000+', icon: Users },
    { label: 'Verified Agents', value: '1,500+', icon: Award },
    { label: 'Cities Covered', value: '36', icon: MapPin }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary via-primary/90 to-primary-dark">
        <div className="absolute inset-0 bg-[url('/api/placeholder/1920/800')] bg-cover bg-center opacity-10" />
        <div className="relative container mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="text-center text-white">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 animate-fade-in">
              Discover Verified Properties
              <span className="block text-accent">Across Nigeria & Africa</span>
            </h1>
            <p className="text-xl sm:text-2xl mb-12 max-w-3xl mx-auto opacity-90 animate-slide-up">
              Africa's most trusted real estate platform with AI-powered recommendations and verified listings
            </p>

            {/* Search Bar */}
            <div className="max-w-5xl mx-auto bg-white rounded-2xl p-8 shadow-large border border-primary/10 animate-scale-in">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 items-end">
                <div>
                  <label className="block text-sm font-semibold text-foreground mb-3">Location</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-primary h-5 w-5 z-10" />
                    <Select value={searchLocation} onValueChange={setSearchLocation}>
                      <SelectTrigger className="pl-10 h-12 border-2 border-primary/30 hover:border-primary/60 focus:border-primary bg-white text-foreground shadow-medium hover:shadow-large focus:shadow-primary transition-all duration-300 font-medium">
                        <SelectValue placeholder="Select State or City..." />
                      </SelectTrigger>
                      <SelectContent className="bg-white border border-primary/20 shadow-xl z-50 max-h-80">
                        {/* States Section */}
                        <div className="px-2 py-1">
                          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">States & FCT</p>
                        </div>
                        {nigerianLocations
                          .filter(location => location.type === 'state')
                          .map((location) => (
                            <SelectItem key={location.value} value={location.value} className="hover:bg-primary/10 focus:bg-primary/10">
                              <div className="flex items-center gap-2">
                                <Building2 className="w-4 h-4 text-primary" />
                                <span>{location.label}</span>
                              </div>
                            </SelectItem>
                          ))
                        }
                        
                        {/* Cities Section */}
                        <div className="px-2 py-1 mt-2 border-t border-muted">
                          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">Major Cities</p>
                        </div>
                        {nigerianLocations
                          .filter(location => location.type === 'city')
                          .map((location) => (
                            <SelectItem key={location.value} value={location.value} className="hover:bg-primary/10 focus:bg-primary/10">
                              <div className="flex items-center gap-2">
                                <Home className="w-4 h-4 text-accent" />
                                <span>{location.label}</span>
                                {location.state && (
                                  <span className="text-xs text-muted-foreground">({location.state})</span>
                                )}
                              </div>
                            </SelectItem>
                          ))
                        }
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-foreground mb-3">Transaction Type</label>
                  <Select value={transactionType} onValueChange={setTransactionType}>
                    <SelectTrigger className="h-12 border-2 border-primary/30 hover:border-primary/60 focus:border-primary bg-white text-foreground shadow-medium hover:shadow-large focus:shadow-primary transition-all duration-300 font-medium">
                      <SelectValue placeholder="Rent, Sale or Co-own" />
                    </SelectTrigger>
                    <SelectContent className="bg-white border border-primary/20 shadow-xl z-50">
                      <SelectItem value="rent" className="hover:bg-primary/10 focus:bg-primary/10">
                        <div className="flex items-center gap-2">
                          <Home className="w-4 h-4 text-primary" />
                          <span>For Rent</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="sale" className="hover:bg-primary/10 focus:bg-primary/10">
                        <div className="flex items-center gap-2">
                          <Building2 className="w-4 h-4 text-accent" />
                          <span>For Sale</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="rent-to-own" className="hover:bg-primary/10 focus:bg-primary/10">
                        <div className="flex items-center gap-2">
                          <TrendingUp className="w-4 h-4 text-success" />
                          <span>Rent-to-Own</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="pay-to-own" className="hover:bg-primary/10 focus:bg-primary/10">
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-warning" />
                          <span>Pay-to-Own</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="co-own" className="hover:bg-primary/10 focus:bg-primary/10">
                        <div className="flex items-center gap-2">
                          <Users className="w-4 h-4 text-success" />
                          <span>Co-ownership</span>
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-foreground mb-3">Price Range (₦)</label>
                  <Select value={priceRange} onValueChange={setPriceRange}>
                    <SelectTrigger className="h-12 border-2 border-primary/30 hover:border-primary/60 focus:border-primary bg-white text-foreground shadow-medium hover:shadow-large focus:shadow-primary transition-all duration-300 font-medium">
                      <SelectValue placeholder="Any Price" />
                    </SelectTrigger>
                    <SelectContent className="bg-white border border-primary/20 shadow-xl z-50">
                      {transactionType === 'rent' || transactionType === 'rent-to-own' ? (
                        <>
                          <SelectItem value="0-500k">₦0 - ₦500K/year</SelectItem>
                          <SelectItem value="500k-1m">₦500K - ₦1M/year</SelectItem>
                          <SelectItem value="1m-3m">₦1M - ₦3M/year</SelectItem>
                          <SelectItem value="3m-5m">₦3M - ₦5M/year</SelectItem>
                          <SelectItem value="5m+">₦5M+/year</SelectItem>
                        </>
                      ) : transactionType === 'pay-to-own' ? (
                        <>
                          <SelectItem value="500k-2m">₦500K - ₦2M (monthly plan)</SelectItem>
                          <SelectItem value="2m-5m">₦2M - ₦5M (monthly plan)</SelectItem>
                          <SelectItem value="5m-10m">₦5M - ₦10M (monthly plan)</SelectItem>
                          <SelectItem value="10m-25m">₦10M - ₦25M (monthly plan)</SelectItem>
                          <SelectItem value="25m+">₦25M+ (monthly plan)</SelectItem>
                        </>
                      ) : transactionType === 'co-own' ? (
                        <>
                          <SelectItem value="0-2m">₦0 - ₦2M (entry)</SelectItem>
                          <SelectItem value="2m-5m">₦2M - ₦5M (entry)</SelectItem>
                          <SelectItem value="5m-10m">₦5M - ₦10M (entry)</SelectItem>
                          <SelectItem value="10m-20m">₦10M - ₦20M (entry)</SelectItem>
                          <SelectItem value="20m+">₦20M+ (entry)</SelectItem>
                        </>
                      ) : (
                        <>
                          <SelectItem value="0-10m">₦0 - ₦10M</SelectItem>
                          <SelectItem value="10m-25m">₦10M - ₦25M</SelectItem>
                          <SelectItem value="25m-50m">₦25M - ₦50M</SelectItem>
                          <SelectItem value="50m-100m">₦50M - ₦100M</SelectItem>
                          <SelectItem value="100m+">₦100M+</SelectItem>
                        </>
                      )}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-foreground mb-3">Property Type</label>
                  <Select value={propertyType} onValueChange={setPropertyType}>
                    <SelectTrigger className="h-12 border-2 border-primary/30 hover:border-primary/60 focus:border-primary bg-white text-foreground shadow-medium hover:shadow-large focus:shadow-primary transition-all duration-300 font-medium">
                      <SelectValue placeholder="Any Type" />
                    </SelectTrigger>
                    <SelectContent className="bg-white border border-primary/20 shadow-xl z-50">
                      <SelectItem value="apartment" className="hover:bg-primary/10">Apartment</SelectItem>
                      <SelectItem value="house" className="hover:bg-primary/10">House</SelectItem>
                      <SelectItem value="duplex" className="hover:bg-primary/10">Duplex</SelectItem>
                      <SelectItem value="villa" className="hover:bg-primary/10">Villa</SelectItem>
                      <SelectItem value="penthouse" className="hover:bg-primary/10">Penthouse</SelectItem>
                      <SelectItem value="bungalow" className="hover:bg-primary/10">Bungalow</SelectItem>
                      <SelectItem value="studio" className="hover:bg-primary/10">Studio</SelectItem>
                      <SelectItem value="service-apartment" className="hover:bg-primary/10">Service Apartment</SelectItem>
                      <SelectItem value="land" className="hover:bg-primary/10">Land</SelectItem>
                      <SelectItem value="commercial" className="hover:bg-primary/10">Commercial</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <Button className="btn-primary h-12 px-8 font-semibold shadow-primary hover:shadow-large hover:-translate-y-0.5 transition-all duration-300">
                  <Search className="w-5 h-5 mr-2" />
                  Search Properties
                </Button>
              </div>

              {/* Quick Actions */}
              <div className="flex flex-wrap gap-3 mt-8 justify-center">
                <Button 
                  variant={isVerifiedOnly ? "default" : "secondary"}
                  className={`${isVerifiedOnly ? 'bg-primary text-white shadow-primary' : 'bg-white text-primary border-2 border-primary hover:bg-primary hover:text-white'} transition-all duration-300 shadow-soft hover:shadow-medium`}
                  onClick={() => setIsVerifiedOnly(!isVerifiedOnly)}
                >
                  <Shield className="w-4 h-4 mr-2" />
                  Verified Only
                </Button>
                <Button 
                  variant="secondary"
                  className="bg-white text-primary border-2 border-accent hover:bg-accent hover:text-accent-foreground transition-all duration-300 shadow-soft hover:shadow-medium"
                >
                  <TrendingUp className="w-4 h-4 mr-2" />
                  Price Drops
                </Button>
                <Button 
                  variant="secondary"
                  className="bg-white text-primary border-2 border-success hover:bg-success hover:text-success-foreground transition-all duration-300 shadow-soft hover:shadow-medium"
                >
                  <Clock className="w-4 h-4 mr-2" />
                  New Listings
                </Button>
              </div>

              {/* Popular Locations */}
              <div className="mt-6 pt-6 border-t border-muted">
                <p className="text-sm font-medium text-muted-foreground mb-3 text-center">Popular Locations:</p>
                <div className="flex flex-wrap gap-2 justify-center">
                  {['Lagos Island', 'Victoria Island', 'Lekki', 'Ikoyi', 'Abuja FCT', 'Port Harcourt', 'Kaduna', 'Ibadan'].map((location) => (
                    <Button
                      key={location}
                      variant="ghost"
                      size="sm"
                      onClick={() => setSearchLocation(location)}
                      className="text-primary hover:bg-primary/10 hover:text-primary-dark transition-all duration-200 text-xs px-3 py-1 rounded-full"
                    >
                      {location}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Stats */}
      <section className="py-12 bg-secondary/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {quickStats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <div key={index} className="text-center">
                  <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <Icon className="w-8 h-8 text-primary" />
                  </div>
                  <div className="text-3xl font-bold text-foreground mb-1">{stat.value}</div>
                  <div className="text-sm text-muted-foreground">{stat.label}</div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* AI Recommendations */}
      <section className="section-padding">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <Badge className="mb-4 bg-accent/10 text-accent-foreground border-accent/20">
              AI-Powered
            </Badge>
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">
              Homes You Might Like
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Our AI analyzes your preferences to recommend the perfect properties for you
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
            {aiRecommendations.map((property) => (
              <Card key={property.id} className="card-property group">
                <div className="relative h-64 overflow-hidden">
                  <img 
                    src={property.image} 
                    alt={property.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                  
                  {/* Badges */}
                  <div className="absolute top-4 left-4 flex gap-2">
                    {property.isVerified && (
                      <Badge className="bg-success text-success-foreground">
                        <CheckCircle className="w-3 h-3 mr-1" />
                        Verified
                      </Badge>
                    )}
                    <Badge className="bg-primary text-primary-foreground">
                      AI Match
                    </Badge>
                  </div>

                  {/* Favorite Button */}
                  <Button 
                    size="sm" 
                    variant="ghost" 
                    className="absolute top-4 right-4 bg-white/20 backdrop-blur-sm hover:bg-white/30"
                  >
                    <Heart className="w-4 h-4" />
                  </Button>

                  {/* Price */}
                  <div className="absolute bottom-4 left-4">
                    <div className="text-2xl font-bold text-white">{property.price}</div>
                    <div className="text-sm text-white/80">{property.type}</div>
                  </div>
                </div>

                <CardContent className="p-6">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="flex items-center">
                      {[...Array(5)].map((_, i) => (
                        <Star 
                          key={i} 
                          className={`w-4 h-4 ${i < Math.floor(property.rating) ? 'text-accent fill-current' : 'text-muted-foreground'}`} 
                        />
                      ))}
                      <span className="text-sm text-muted-foreground ml-1">({property.rating})</span>
                    </div>
                  </div>

                  <h3 className="text-xl font-semibold mb-2 group-hover:text-primary transition-colors">
                    {property.title}
                  </h3>
                  
                  <p className="text-muted-foreground mb-4 flex items-center">
                    <MapPin className="w-4 h-4 mr-1" />
                    {property.location}
                  </p>

                  {/* Property Features */}
                  <div className="flex items-center justify-between text-sm text-muted-foreground mb-4">
                    <div className="flex items-center">
                      <Bed className="w-4 h-4 mr-1" />
                      {property.beds} beds
                    </div>
                    <div className="flex items-center">
                      <Bath className="w-4 h-4 mr-1" />
                      {property.baths} baths
                    </div>
                    <div className="flex items-center">
                      <Maximize className="w-4 h-4 mr-1" />
                      {property.sqft}
                    </div>
                  </div>

                  {/* Features Tags */}
                  <div className="flex flex-wrap gap-1 mb-4">
                    {property.features.slice(0, 2).map((feature, idx) => (
                      <Badge key={idx} variant="secondary" className="text-xs">
                        {feature}
                      </Badge>
                    ))}
                    {property.features.length > 2 && (
                      <Badge variant="secondary" className="text-xs">
                        +{property.features.length - 2} more
                      </Badge>
                    )}
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="text-sm text-muted-foreground">
                      by {property.agent}
                    </div>
                    <Button size="sm" className="btn-primary">
                      View Details
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* All Properties Grid */}
      <section className="section-padding bg-secondary/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-12">
            <div>
              <h2 className="text-3xl lg:text-4xl font-bold mb-4">
                All Properties
              </h2>
              <p className="text-xl text-muted-foreground">
                Browse all verified listings across Nigeria
              </p>
            </div>
            <Button variant="outline" className="hidden md:flex">
              <Filter className="w-4 h-4 mr-2" />
              Advanced Filters
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredProperties.map((property) => (
              <Link key={property.id} to={`/marketplace/${property.id}`}>
                <Card className="card-property group">
                  <div className="relative h-64 overflow-hidden">
                    <img 
                      src={property.image} 
                      alt={property.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                    
                    {/* Badges */}
                    <div className="absolute top-4 left-4 flex gap-2">
                      {property.isVerified && (
                        <Badge className="bg-success text-success-foreground">
                          <CheckCircle className="w-3 h-3 mr-1" />
                          Verified
                        </Badge>
                      )}
                    </div>

                    {/* Favorite Button */}
                    <Button 
                      size="sm" 
                      variant="ghost" 
                      className="absolute top-4 right-4 bg-white/20 backdrop-blur-sm hover:bg-white/30"
                    >
                      <Heart className="w-4 h-4" />
                    </Button>

                    {/* Price */}
                    <div className="absolute bottom-4 left-4">
                      <div className="text-2xl font-bold text-white">{property.price}</div>
                      <div className="text-sm text-white/80">{property.type}</div>
                    </div>
                  </div>

                  <CardContent className="p-6">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="flex items-center">
                        {[...Array(5)].map((_, i) => (
                          <Star 
                            key={i} 
                            className={`w-4 h-4 ${i < Math.floor(property.rating) ? 'text-accent fill-current' : 'text-muted-foreground'}`} 
                          />
                        ))}
                        <span className="text-sm text-muted-foreground ml-1">({property.rating})</span>
                      </div>
                    </div>

                    <h3 className="text-xl font-semibold mb-2 group-hover:text-primary transition-colors">
                      {property.title}
                    </h3>
                    
                    <p className="text-muted-foreground mb-4 flex items-center">
                      <MapPin className="w-4 h-4 mr-1" />
                      {property.location}
                    </p>

                    {/* Property Features */}
                    <div className="flex items-center justify-between text-sm text-muted-foreground mb-4">
                      <div className="flex items-center">
                        <Bed className="w-4 h-4 mr-1" />
                        {property.beds} beds
                      </div>
                      <div className="flex items-center">
                        <Bath className="w-4 h-4 mr-1" />
                        {property.baths} baths
                      </div>
                      <div className="flex items-center">
                        <Maximize className="w-4 h-4 mr-1" />
                        {property.sqft}
                      </div>
                    </div>

                    {/* Features Tags */}
                    <div className="flex flex-wrap gap-1 mb-4">
                      {property.features.slice(0, 2).map((feature, idx) => (
                        <Badge key={idx} variant="secondary" className="text-xs">
                          {feature}
                        </Badge>
                      ))}
                      {property.features.length > 2 && (
                        <Badge variant="secondary" className="text-xs">
                          +{property.features.length - 2} more
                        </Badge>
                      )}
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="text-sm text-muted-foreground">
                        by {property.agent}
                      </div>
                      <Button size="sm" className="btn-primary">
                        View Details
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="section-padding bg-gradient-to-br from-primary via-primary/90 to-primary-dark text-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold mb-4">
            Start Your Journey to Your Next Home Today
          </h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto opacity-90">
            Join thousands of satisfied customers who found their perfect home with eHomes
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/signup">
              <Button className="btn-hero bg-accent text-accent-foreground hover:bg-accent/90">
                Sign Up Now
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
            <Link to="/agent-signup">
              <Button variant="outline" className="border-white text-white hover:bg-white hover:text-primary h-12 px-8 font-semibold transition-all duration-300 hover:shadow-lg">
                List Your Property
                <Building2 className="w-5 h-5 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Marketplace;