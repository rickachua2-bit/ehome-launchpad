import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Home, 
  CreditCard, 
  Truck, 
  Wrench, 
  Zap, 
  Shield, 
  Search, 
  MapPin, 
  CheckCircle,
  Bot,
  Lock,
  MessageCircle,
  Wallet,
  ArrowRight,
  Play,
  Users,
  TrendingUp,
  Award,
  Globe,
  Smartphone,
  Star,
  Quote,
  Facebook,
  Instagram,
  Twitter,
  Linkedin,
  ChevronRight,
  Building,
  UserCheck,
  Clock,
  Phone,
  Settings,
  Eye,
  FileText
} from 'lucide-react';
import Footer from '@/components/Footer';
import Header from '@/components/Header';
import { FeaturedSection } from '@/components/FeaturedSection';
import PropertyMap from '@/components/PropertyMap';
import heroImage from '@/assets/hero-real-estate.jpg';
import property1 from '@/assets/property-1.jpg';
import property2 from '@/assets/property-2.jpg';
import property3 from '@/assets/property-3.jpg';

const Homepage = () => {
  const [searchLocation, setSearchLocation] = useState('');
  const [showMap, setShowMap] = useState(false);
  const navigate = useNavigate();

  // Handle search functionality
  const handleSearch = () => {
    if (searchLocation.trim()) {
      // Navigate to marketplace with location filter
      navigate(`/marketplace?location=${encodeURIComponent(searchLocation.trim())}`);
    } else {
      // Navigate to marketplace without filter
      navigate('/marketplace');
    }
  };

  // Handle Enter key press in search input
  const handleSearchKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  // Value Proposition Cards
  const valueProps = [
    {
      icon: CheckCircle,
      title: 'Verified Properties',
      description: 'Find homes you can trust',
      color: 'text-primary'
    },
    {
      icon: CreditCard,
      title: 'Easy Payments',
      description: 'Rent, mortgage, utilities — all in ₦ NGN',
      color: 'text-accent'
    },
    {
      icon: Truck,
      title: 'Moving & Services',
      description: 'Book movers, furniture, and handymen instantly',
      color: 'text-primary'
    },
    {
      icon: Lock,
      title: 'Secure Escrow',
      description: 'Transactions protected until handover',
      color: 'text-accent'
    }
  ];

  // Featured Properties with Nigerian locations and NGN
  const featuredProperties = [
    {
      id: 1,
      image: property1,
      price: '₦85,000,000',
      title: 'Modern Family Duplex',
      location: 'Lekki Phase 1, Lagos',
      type: 'Duplex',
      beds: 4,
      baths: 3,
      sqft: '2,500 sq ft',
      verified: true
    },
    {
      id: 2,
      image: property2,
      price: '₦45,000,000',
      title: 'Luxury Apartment',
      location: 'Victoria Island, Lagos',
      type: 'Apartment',
      beds: 3,
      baths: 2,
      sqft: '1,800 sq ft',
      verified: true
    },
    {
      id: 3,
      image: property3,
      price: '₦120,000,000',
      title: 'Executive Villa',
      location: 'Banana Island, Lagos',
      type: 'Villa',
      beds: 5,
      baths: 4,
      sqft: '4,200 sq ft',
      verified: true
    }
  ];

  // Quick Navigation Tiles
  const navigationTiles = [
    {
      icon: Home,
      title: 'Properties',
      description: 'Rent, Buy, Rent-to-Own, Pay-to-Own, Service Apartments',
      href: '/properties',
      gradient: 'from-primary to-primary/80'
    },
    {
      icon: Zap,
      title: 'Utilities & Bills',
      description: 'Electricity, Airtime, Internet, TV, Betting',
      href: '/utilities',
      gradient: 'from-accent to-accent/80'
    },
    {
      icon: Truck,
      title: 'Logistics & Moving',
      description: 'Book trucks, vans, bikes with real-time tracking',
      href: '/logistics',
      gradient: 'from-blue-500 to-blue-600'
    },
    {
      icon: Wrench,
      title: 'Home Services',
      description: 'Handymen, plumbers, electricians, furnishing',
      href: '/services',
      gradient: 'from-orange-500 to-orange-600'
    },
    {
      icon: Shield,
      title: 'Legal Services',
      description: 'Document verification & preparation, fraud protection',
      href: '/legal-services',
      gradient: 'from-purple-500 to-purple-600'
    },
    {
      icon: Lock,
      title: 'Insurance & Security',
      description: 'Home insurance, rentals insurance, smart security',
      href: '/insurance',
      gradient: 'from-green-500 to-green-600'
    }
  ];

  // How It Works Steps
  const howItWorksSteps = [
    {
      icon: UserCheck,
      title: 'Sign Up / Login',
      description: 'Create your free eHomes account'
    },
    {
      icon: Search,
      title: 'Browse Verified Properties',
      description: 'Find your perfect home from verified listings'
    },
    {
      icon: Wallet,
      title: 'Pay with Wallet in ₦',
      description: 'Secure payments through eHomes Wallet'
    },
    {
      icon: Truck,
      title: 'Book Movers / Services',
      description: 'Professional services at your fingertips'
    },
    {
      icon: Lock,
      title: 'Secure Escrow & Insurance',
      description: 'Complete protection for your transaction'
    }
  ];

  // Testimonials
  const testimonials = [
    {
      name: 'Adebayo Ogundimu',
      role: 'Property Buyer',
      content: 'I found my Lekki apartment and paid rent seamlessly on eHomes. The verification process gave me complete confidence.',
      avatar: '👨🏿‍💼'
    },
    {
      name: 'Sarah Okechukwu',
      role: 'Real Estate Agent',
      content: 'eHomes helped me close deals faster with verified escrow. My clients trust the platform completely.',
      avatar: '👩🏿‍💼'
    },
    {
      name: 'Michael Adeyemi',
      role: 'Furniture Vendor',
      content: 'I sell furniture directly to new homeowners via eHomes. The integrated marketplace is brilliant for business.',
      avatar: '👨🏿‍🔧'
    }
  ];

  // Partners with icons
  const partners = [
    { name: 'Paystack', icon: CreditCard },
    { name: 'VTPass', icon: Settings }, 
    { name: 'VerifyMe', icon: Eye },
    { name: 'Leadway Assurance', icon: Shield },
    { name: 'Kwik Delivery', icon: Truck },
    { name: 'AIICO Insurance', icon: FileText }
  ];

  return (
    <div className="min-h-screen">
      {/* SEO Meta Tags */}
      <title>eHomes – Nigeria's Real Estate Super App | Buy, Rent, Move & More</title>
      <meta name="description" content="Discover, Rent, Buy, Pay Bills & Insure with eHomes, the #1 property super app for Nigeria & Africa. Verified properties, secure payments in Naira." />
      <meta property="og:title" content="eHomes – Nigeria's Real Estate Super App" />
      <meta property="og:description" content="The future of real estate in Nigeria & Africa. Find verified properties, pay bills, and more." />
      <meta property="og:type" content="website" />
      <meta name="twitter:card" content="summary_large_image" />
      
      <Header />
      
      {/* Hero Section */}
      <section 
        className="relative min-h-[100vh] flex items-center justify-center text-white overflow-hidden"
        style={{
          backgroundImage: `linear-gradient(135deg, hsl(145 63% 49% / 0.95), hsl(210 29% 24% / 0.85)), url(${heroImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundAttachment: 'fixed'
        }}
      >
        {/* Animated Background Elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-10 w-20 h-20 bg-accent/20 rounded-full animate-pulse" />
          <div className="absolute bottom-40 right-20 w-32 h-32 bg-primary/10 rounded-full animate-pulse animation-delay-2000" />
          <div className="absolute top-1/2 left-1/4 w-16 h-16 bg-accent/30 rounded-full animate-pulse animation-delay-1000" />
        </div>

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <div className="max-w-6xl mx-auto">
            {/* Main Headline */}
            <div className="mb-12 animate-fade-in">
              <Badge className="mb-6 bg-white/20 text-white border-white/30 px-6 py-2 text-base">
                <Users className="w-5 h-5 mr-2" />
                50,000+ Nigerians Trust eHomes
              </Badge>
              <h1 className="text-4xl sm:text-5xl lg:text-7xl font-bold mb-6 leading-tight">
                Nigeria's No.1 Real Estate{' '}
                <span className="text-gradient bg-gradient-to-r from-accent to-white bg-clip-text text-transparent">
                  Super App
                </span>
              </h1>
              <p className="text-xl sm:text-2xl lg:text-2xl mb-8 max-w-4xl mx-auto opacity-90 leading-relaxed">
                Search, Rent, Buy, Insure, Move & Verify — All Services in One Powerful App
              </p>
            </div>

            {/* Service Icons Grid */}
            <div className="grid grid-cols-3 md:grid-cols-6 gap-4 mb-12 animate-slide-up">
              {navigationTiles.map((service, index) => (
                <div key={index} className="group cursor-pointer" onClick={() => navigate(service.href)}>
                  <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/20 hover:bg-white/20 transition-all duration-300 hover:scale-105">
                    <service.icon className="w-8 h-8 text-white mx-auto mb-2" />
                    <p className="text-white text-xs font-medium">{service.title}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Main CTAs */}
            <div className="flex flex-col sm:flex-row gap-6 justify-center mb-12 animate-scale-in">
              <Link to="/signup">
                <Button className="btn-cta text-xl px-12 py-5 h-auto group shadow-2xl">
                  Join 50,000+ Users FREE
                  <ArrowRight className="w-6 h-6 ml-3 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
              <Link to="/agent-signup">
                <Button variant="outline" className="border-2 border-white text-white hover:bg-white hover:text-primary text-xl px-12 py-5 h-auto transition-all duration-300">
                  <Building className="w-6 h-6 mr-3" />
                  List Your Property
                </Button>
              </Link>
            </div>

            {/* Value Proposition Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12 animate-slide-up">
              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
                <CheckCircle className="w-12 h-12 text-accent mx-auto mb-4" />
                <h3 className="text-lg font-bold text-white mb-2">100% Verified</h3>
                <p className="text-white/80 text-sm">All properties and services verified with fraud protection</p>
              </div>
              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
                <Shield className="w-12 h-12 text-accent mx-auto mb-4" />
                <h3 className="text-lg font-bold text-white mb-2">Secure Escrow</h3>
                <p className="text-white/80 text-sm">Your money protected until service completion</p>
              </div>
              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
                <Clock className="w-12 h-12 text-accent mx-auto mb-4" />
                <h3 className="text-lg font-bold text-white mb-2">Instant Access</h3>
                <p className="text-white/80 text-sm">Book services and pay bills in seconds</p>
              </div>
            </div>

            {/* Quick Search */}
            <div className="max-w-4xl mx-auto bg-white/5 backdrop-blur-xl rounded-3xl p-8 border border-white/10 shadow-2xl">
              <div className="text-center mb-6">
                <h3 className="text-white text-2xl font-bold mb-2">🏠 Find Your Dream Property</h3>
                <p className="text-white/80 text-sm">Over 25,000 verified properties across Nigeria</p>
              </div>
              
              {/* Modern Search Form */}
              <div className="bg-white rounded-2xl p-6 shadow-xl">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                  {/* Location Search */}
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5 z-10" />
                      <Input
                        type="text"
                        placeholder="Enter city, state, or landmark..."
                        value={searchLocation}
                        onChange={(e) => setSearchLocation(e.target.value)}
                        onKeyPress={handleSearchKeyPress}
                        className="pl-10 h-12 border-2 border-muted-foreground/30 bg-background text-foreground focus:border-primary focus:ring-primary/20 transition-all duration-300 shadow-sm"
                        list="nigerian-locations"
                      />
                      <datalist id="nigerian-locations">
                        {/* FCT */}
                        <option value="Abuja (FCT)">Abuja - Federal Capital Territory</option>
                        
                        {/* Major Cities */}
                        <option value="Lagos, Lagos State">Lagos - Commercial Capital</option>
                        <option value="Kano, Kano State">Kano - Northern Commercial Hub</option>
                        <option value="Ibadan, Oyo State">Ibadan - Oyo State Capital</option>
                        <option value="Port Harcourt, Rivers State">Port Harcourt - Oil City</option>
                        <option value="Kaduna, Kaduna State">Kaduna - Northern Nigeria</option>
                        <option value="Benin City, Edo State">Benin City - Edo State</option>
                        <option value="Ilorin, Kwara State">Ilorin - Kwara State</option>
                        <option value="Jos, Plateau State">Jos - Plateau State</option>
                        <option value="Warri, Delta State">Warri - Delta State</option>
                        <option value="Calabar, Cross River State">Calabar - Cross River</option>
                        
                        {/* Lagos Areas */}
                        <option value="Lekki, Lagos">Lekki - Lagos</option>
                        <option value="Victoria Island, Lagos">Victoria Island - Lagos</option>
                        <option value="Ikoyi, Lagos">Ikoyi - Lagos</option>
                        <option value="Surulere, Lagos">Surulere - Lagos</option>
                        <option value="Ikeja, Lagos">Ikeja - Lagos</option>
                        <option value="Yaba, Lagos">Yaba - Lagos</option>
                        <option value="Ajah, Lagos">Ajah - Lagos</option>
                        
                        {/* Abuja Areas */}
                        <option value="Maitama, Abuja">Maitama - Abuja</option>
                        <option value="Asokoro, Abuja">Asokoro - Abuja</option>
                        <option value="Wuse, Abuja">Wuse - Abuja</option>
                        <option value="Garki, Abuja">Garki - Abuja</option>
                        <option value="Gwarinpa, Abuja">Gwarinpa - Abuja</option>
                        
                        {/* All 36 States */}
                        <option value="Abia State">Abia State (Umuahia)</option>
                        <option value="Adamawa State">Adamawa State (Yola)</option>
                        <option value="Akwa Ibom State">Akwa Ibom State (Uyo)</option>
                        <option value="Anambra State">Anambra State (Awka)</option>
                        <option value="Bauchi State">Bauchi State (Bauchi)</option>
                        <option value="Bayelsa State">Bayelsa State (Yenagoa)</option>
                        <option value="Benue State">Benue State (Makurdi)</option>
                        <option value="Borno State">Borno State (Maiduguri)</option>
                        <option value="Cross River State">Cross River State (Calabar)</option>
                        <option value="Delta State">Delta State (Asaba)</option>
                        <option value="Ebonyi State">Ebonyi State (Abakaliki)</option>
                        <option value="Edo State">Edo State (Benin City)</option>
                        <option value="Ekiti State">Ekiti State (Ado Ekiti)</option>
                        <option value="Enugu State">Enugu State (Enugu)</option>
                        <option value="Gombe State">Gombe State (Gombe)</option>
                        <option value="Imo State">Imo State (Owerri)</option>
                        <option value="Jigawa State">Jigawa State (Dutse)</option>
                        <option value="Kaduna State">Kaduna State (Kaduna)</option>
                        <option value="Kano State">Kano State (Kano)</option>
                        <option value="Katsina State">Katsina State (Katsina)</option>
                        <option value="Kebbi State">Kebbi State (Birnin Kebbi)</option>
                        <option value="Kogi State">Kogi State (Lokoja)</option>
                        <option value="Kwara State">Kwara State (Ilorin)</option>
                        <option value="Lagos State">Lagos State (Ikeja)</option>
                        <option value="Nasarawa State">Nasarawa State (Lafia)</option>
                        <option value="Niger State">Niger State (Minna)</option>
                        <option value="Ogun State">Ogun State (Abeokuta)</option>
                        <option value="Ondo State">Ondo State (Akure)</option>
                        <option value="Osun State">Osun State (Osogbo)</option>
                        <option value="Oyo State">Oyo State (Ibadan)</option>
                        <option value="Plateau State">Plateau State (Jos)</option>
                        <option value="Rivers State">Rivers State (Port Harcourt)</option>
                        <option value="Sokoto State">Sokoto State (Sokoto)</option>
                        <option value="Taraba State">Taraba State (Jalingo)</option>
                        <option value="Yobe State">Yobe State (Damaturu)</option>
                        <option value="Zamfara State">Zamfara State (Gusau)</option>
                        
                        {/* Other Major Cities */}
                        <option value="Aba, Abia State">Aba - Commercial Hub</option>
                        <option value="Umuahia, Abia State">Umuahia - Abia Capital</option>
                        <option value="Yola, Adamawa State">Yola - Adamawa Capital</option>
                        <option value="Uyo, Akwa Ibom State">Uyo - Akwa Ibom Capital</option>
                        <option value="Awka, Anambra State">Awka - Anambra Capital</option>
                        <option value="Onitsha, Anambra State">Onitsha - Commercial City</option>
                        <option value="Bauchi, Bauchi State">Bauchi - State Capital</option>
                        <option value="Yenagoa, Bayelsa State">Yenagoa - Bayelsa Capital</option>
                        <option value="Makurdi, Benue State">Makurdi - Benue Capital</option>
                        <option value="Maiduguri, Borno State">Maiduguri - Borno Capital</option>
                        <option value="Asaba, Delta State">Asaba - Delta Capital</option>
                        <option value="Abakaliki, Ebonyi State">Abakaliki - Ebonyi Capital</option>
                        <option value="Ado Ekiti, Ekiti State">Ado Ekiti - Ekiti Capital</option>
                        <option value="Enugu, Enugu State">Enugu - Coal City</option>
                        <option value="Gombe, Gombe State">Gombe - State Capital</option>
                        <option value="Owerri, Imo State">Owerri - Imo Capital</option>
                        <option value="Dutse, Jigawa State">Dutse - Jigawa Capital</option>
                        <option value="Katsina, Katsina State">Katsina - State Capital</option>
                        <option value="Birnin Kebbi, Kebbi State">Birnin Kebbi - Kebbi Capital</option>
                        <option value="Lokoja, Kogi State">Lokoja - Confluence City</option>
                        <option value="Lafia, Nasarawa State">Lafia - Nasarawa Capital</option>
                        <option value="Minna, Niger State">Minna - Niger Capital</option>
                        <option value="Abeokuta, Ogun State">Abeokuta - Ogun Capital</option>
                        <option value="Akure, Ondo State">Akure - Ondo Capital</option>
                        <option value="Osogbo, Osun State">Osogbo - Osun Capital</option>
                        <option value="Sokoto, Sokoto State">Sokoto - Sokoto Capital</option>
                        <option value="Jalingo, Taraba State">Jalingo - Taraba Capital</option>
                        <option value="Damaturu, Yobe State">Damaturu - Yobe Capital</option>
                        <option value="Gusau, Zamfara State">Gusau - Zamfara Capital</option>
                      </datalist>
                    </div>
                  </div>
                  
                  {/* Property Type */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Property Type</label>
                    <select className="w-full h-12 border-2 border-muted-foreground/30 bg-background text-foreground rounded-lg px-3 focus:border-primary focus:ring-primary/20 transition-all duration-300 shadow-sm">
                      <option>Any Type</option>
                      <option>Apartment</option>
                      <option>House</option>
                      <option>Duplex</option>
                      <option>Villa</option>
                      <option>Mansion</option>
                      <option>Penthouse</option>
                      <option>Bungalow</option>
                      <option>Flat</option>
                      <option>Studio</option>
                      <option>Mini Flat</option>
                      <option>Self Contain</option>
                      <option>Room & Parlour</option>
                      <option>Terrace</option>
                      <option>Townhouse</option>
                      <option>Detached House</option>
                      <option>Semi-Detached</option>
                      <option>Service Apartment</option>
                      <option>Serviced Plot</option>
                      <option>Commercial Land</option>
                      <option>Residential Land</option>
                      <option>Office Space</option>
                      <option>Shop/Store</option>
                      <option>Warehouse</option>
                      <option>Factory</option>
                      <option>Plaza/Mall</option>
                      <option>Hotel/Lodge</option>
                    </select>
                  </div>
                  
                  {/* Budget Range */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Budget</label>
                    <select className="w-full h-12 border-2 border-muted-foreground/30 bg-background text-foreground rounded-lg px-3 focus:border-primary focus:ring-primary/20 transition-all duration-300 shadow-sm">
                      <option>Any Budget</option>
                      <option>₦500k - ₦2M</option>
                      <option>₦2M - ₦10M</option>
                      <option>₦10M - ₦50M</option>
                      <option>₦50M+</option>
                    </select>
                  </div>
                </div>
                
                {/* Advanced Filters */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Bedrooms</label>
                    <select className="w-full h-10 border-2 border-muted-foreground/30 bg-background text-foreground rounded-lg px-3 text-sm focus:border-primary focus:ring-primary/20 transition-all duration-300 shadow-sm">
                      <option>Any</option>
                      <option>1+</option>
                      <option>2+</option>
                      <option>3+</option>
                      <option>4+</option>
                      <option>5+</option>
                      <option>6+</option>
                      <option>7+</option>
                      <option>8+</option>
                      <option>10+</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Bathrooms</label>
                    <select className="w-full h-10 border-2 border-muted-foreground/30 bg-background text-foreground rounded-lg px-3 text-sm focus:border-primary focus:ring-primary/20 transition-all duration-300 shadow-sm">
                      <option>Any</option>
                      <option>1+</option>
                      <option>2+</option>
                      <option>3+</option>
                      <option>4+</option>
                      <option>5+</option>
                      <option>6+</option>
                      <option>7+</option>
                      <option>8+</option>
                      <option>10+</option>
                      <option>12+</option>
                      <option>15+</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Purpose</label>
                    <select className="w-full h-10 border-2 border-muted-foreground/30 bg-background text-foreground rounded-lg px-3 text-sm focus:border-primary focus:ring-primary/20 transition-all duration-300 shadow-sm">
                      <option>Buy/Rent</option>
                      <option>For Sale</option>
                      <option>For Rent</option>
                      <option>Rent-to-Own</option>
                      <option>Pay-to-Own</option>
                      <option>Service Apartments</option>
                    </select>
                  </div>
                  <div className="flex items-end">
                    <Button
                      variant="ghost"
                      className="h-10 text-primary hover:text-primary hover:bg-primary/5 text-sm"
                    >
                      <Shield className="w-4 h-4 mr-2" />
                      Verified Only
                    </Button>
                  </div>
                </div>
                
                {/* Search Button */}
                <div className="flex flex-col sm:flex-row gap-4">
                  <Button 
                    onClick={handleSearch}
                    className="flex-1 h-14 bg-gradient-to-r from-primary to-primary-dark hover:from-primary-dark hover:to-primary text-white font-semibold text-lg shadow-lg hover:shadow-xl transition-all duration-300 group"
                  >
                    <Search className="w-5 h-5 mr-3" />
                    Search Properties
                    <ArrowRight className="w-5 h-5 ml-3 group-hover:translate-x-1 transition-transform" />
                  </Button>
                  <Button 
                    variant="outline"
                    onClick={() => setShowMap(true)}
                    className="h-14 px-6 border-2 border-primary text-primary hover:bg-primary hover:text-white transition-all duration-300"
                  >
                    <MapPin className="w-5 h-5 mr-2" />
                    Map View
                  </Button>
                </div>
              </div>
              
              {/* Popular Searches */}
              <div className="mt-6 text-center">
                <p className="text-white/70 text-sm mb-3">🔥 Popular searches:</p>
                <div className="flex flex-wrap justify-center gap-2">
                  {[
                    { city: 'Lekki Apartments', count: '2,400+' },
                    { city: 'Victoria Island', count: '1,200+' },
                    { city: 'Ikoyi Luxury', count: '800+' },
                    { city: 'Abuja Houses', count: '3,100+' },
                    { city: 'Port Harcourt', count: '900+' }
                  ].map((item) => (
                    <Button
                      key={item.city}
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setSearchLocation(item.city);
                        navigate(`/properties?location=${encodeURIComponent(item.city)}`);
                      }}
                      className="bg-white/10 text-white hover:bg-white/20 border border-white/20 rounded-full px-4 py-2 text-sm transition-all duration-200 hover:scale-105"
                    >
                      {item.city}
                      <Badge variant="secondary" className="ml-2 bg-accent text-xs">
                        {item.count}
                      </Badge>
                    </Button>
                  ))}
                </div>
              </div>
            </div>

            {/* Social Proof */}
            <div className="mt-12 animate-fade-in">
              <div className="flex flex-wrap justify-center items-center gap-8 opacity-70">
                <div className="flex items-center text-white/80">
                  <Star className="w-5 h-5 text-accent mr-2" />
                  <span className="font-semibold">4.8/5</span>
                  <span className="ml-1">Rating</span>
                </div>
                <div className="flex items-center text-white/80">
                  <Building className="w-5 h-5 text-accent mr-2" />
                  <span className="font-semibold">25,000+</span>
                  <span className="ml-1">Properties</span>
                </div>
                <div className="flex items-center text-white/80">
                  <Shield className="w-5 h-5 text-accent mr-2" />
                  <span className="font-semibold">₦2B+</span>
                  <span className="ml-1">Protected</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
          <div className="w-6 h-10 border-2 border-white/50 rounded-full flex justify-center">
            <div className="w-1 h-3 bg-white/50 rounded-full mt-2 animate-pulse" />
          </div>
        </div>
      </section>

      {/* Why eHomes Value Proposition */}
      <section className="section-padding bg-gradient-to-b from-background to-muted/20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl lg:text-5xl font-bold mb-6">
              Why <span className="text-gradient">eHomes</span>?
            </h2>
            <p className="text-xl lg:text-2xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              We are redefining real estate in Africa with cutting-edge technology and unmatched trust
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {valueProps.map((prop, index) => (
              <div key={index} className="text-center group">
                <div className={`w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center group-hover:from-primary/20 group-hover:to-accent/20 transition-all duration-300 hover:scale-110`}>
                  <prop.icon className={`w-10 h-10 ${prop.color}`} />
                </div>
                <h3 className="text-xl font-bold mb-3 group-hover:text-primary transition-colors">{prop.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{prop.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Section */}
      <FeaturedSection />

      {/* Featured Properties Section */}
      <section className="section-padding bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-12 gap-6">
            <div>
              <h2 className="text-4xl lg:text-5xl font-bold mb-4">
                Properties Lock
              </h2>
              <p className="text-xl text-muted-foreground max-w-2xl">
                Discover verified properties across Nigeria with our <span className="text-primary font-semibold">AI recommendation engine</span>
              </p>
            </div>
            <Link to="/marketplace">
              <Button className="btn-hero group">
                View All Properties
                <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
            {featuredProperties.map((property) => (
              <Card key={property.id} className="card-property group cursor-pointer">
                <div className="relative h-64 overflow-hidden">
                  <img 
                    src={property.image} 
                    alt={property.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                  
                  {/* Verified Badge */}
                  {property.verified && (
                    <Badge className="absolute top-4 left-4 bg-primary text-primary-foreground border-0 font-semibold">
                      <CheckCircle className="w-3 h-3 mr-1" />
                      Verified
                    </Badge>
                  )}
                  
                  {/* Property Type */}
                  <Badge className="absolute top-4 right-4 bg-accent text-accent-foreground border-0">
                    {property.type}
                  </Badge>
                  
                  {/* Price */}
                  <div className="absolute bottom-4 left-4 text-white">
                    <p className="text-2xl font-bold">{property.price}</p>
                  </div>
                </div>
                
                <CardContent className="p-6">
                  <h3 className="text-xl font-bold mb-3 group-hover:text-primary transition-colors">
                    {property.title}
                  </h3>
                  <p className="text-muted-foreground mb-4 flex items-center">
                    <MapPin className="w-4 h-4 mr-2 text-primary" />
                    {property.location}
                  </p>
                  <div className="flex items-center justify-between text-sm font-medium">
                    <span className="flex items-center">
                      <Home className="w-4 h-4 mr-1" />
                      {property.beds} beds
                    </span>
                    <span className="flex items-center">
                      <Building className="w-4 h-4 mr-1" />
                      {property.baths} baths
                    </span>
                    <span className="text-muted-foreground">{property.sqft}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* AI Recommendations Preview */}
          <div className="bg-gradient-to-r from-primary/5 to-accent/5 rounded-2xl p-8 text-center">
            <div className="flex items-center justify-center mb-4">
              <Bot className="w-8 h-8 text-primary mr-3" />
              <h3 className="text-2xl font-bold">Homes You Might Like</h3>
            </div>
            <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
              Our AI analyzes your preferences to recommend perfect properties. Sign up to unlock personalized recommendations.
            </p>
            <Link to="/signup">
              <Button className="btn-hero">
                Start Your Journey
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Quick Navigation Tiles */}
      <section className="section-padding">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl lg:text-5xl font-bold mb-6">
              All Services in One Super App
            </h2>
            <p className="text-xl lg:text-2xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              From property discovery to bill payments, legal services to logistics — everything you need is integrated
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {navigationTiles.map((service, index) => (
              <Link key={index} to={service.href}>
                <Card className="card-elevated group cursor-pointer h-full">
                  <CardHeader className="text-center pb-4">
                    <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${service.gradient}/10 flex items-center justify-center mx-auto mb-4 group-hover:${service.gradient}/20 transition-all duration-300`}>
                      <service.icon className="w-8 h-8 text-primary" />
                    </div>
                    <CardTitle className="text-xl group-hover:text-primary transition-colors">
                      {service.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="text-center text-base">
                      {service.description}
                    </CardDescription>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="section-padding bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl lg:text-5xl font-bold mb-6">
              How It Works
            </h2>
            <p className="text-xl lg:text-2xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              Your journey to finding the perfect home in 5 simple steps
            </p>
          </div>
          
          <div className="relative">
            {/* Timeline Line */}
            <div className="hidden lg:block absolute top-1/2 left-0 right-0 h-1 bg-gradient-to-r from-primary to-accent transform -translate-y-1/2 z-0" />
            
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-8 relative z-10">
              {howItWorksSteps.map((step, index) => (
                <div key={index} className="text-center">
                  <div className="w-20 h-20 bg-white rounded-full border-4 border-primary flex items-center justify-center mx-auto mb-6 shadow-lg">
                    <step.icon className="w-8 h-8 text-primary" />
                  </div>
                  <div className="bg-white rounded-2xl p-6 shadow-medium">
                    <h3 className="text-lg font-bold mb-3">{step.title}</h3>
                    <p className="text-muted-foreground text-sm">{step.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="text-center mt-12">
            <Link to="/signup">
              <Button className="btn-hero text-lg px-10 py-4 h-auto">
                Start For Free
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Trust & Partners */}
      <section className="section-padding">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">
              Trusted by Nigeria's Leading Service Providers
            </h2>
            <p className="text-xl text-muted-foreground">
              We partner with the best to deliver exceptional experiences
            </p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8 items-center opacity-60">
            {partners.map((partner, index) => (
              <div key={index} className="text-center">
                <div className="bg-muted/50 rounded-lg px-4 py-6 flex flex-col items-center space-y-2">
                  <partner.icon className="h-8 w-8 text-primary" />
                  <span className="font-semibold text-sm">{partner.name}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="section-padding">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl lg:text-5xl font-bold mb-6">
              What Our Users Say
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Real stories from real people who transformed their lives with eHomes
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <Card key={index} className="card-elevated">
                <CardContent className="p-8">
                  <Quote className="w-8 h-8 text-primary mb-4" />
                  <p className="text-muted-foreground mb-6 leading-relaxed italic">
                    "{testimonial.content}"
                  </p>
                  <div className="flex items-center">
                    <div className="w-12 h-12 bg-gradient-to-br from-primary to-accent rounded-full flex items-center justify-center text-white text-xl mr-4">
                      {testimonial.avatar}
                    </div>
                    <div>
                      <h4 className="font-bold">{testimonial.name}</h4>
                      <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA Banner */}
      <section className="section-padding bg-gradient-to-r from-primary to-accent text-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl lg:text-5xl font-bold mb-6">
            Join the Real Estate Revolution Today
          </h2>
          <p className="text-xl lg:text-2xl mb-12 opacity-95 max-w-3xl mx-auto leading-relaxed">
            Be part of the future of African real estate. Start your journey with eHomes now.
          </p>
          <div className="flex flex-col sm:flex-row gap-6 justify-center">
            <Link to="/signup">
              <Button className="bg-white text-primary hover:bg-white/90 text-lg px-10 py-4 h-auto font-bold">
                Sign Up (Free)
              </Button>
            </Link>
            <Link to="/agent-signup">
              <Button variant="secondary" className="bg-white text-primary border-2 border-primary hover:bg-primary hover:text-white text-lg px-10 py-4 h-auto font-bold shadow-soft hover:shadow-medium transition-all duration-300">
                List a Property (Agents)
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <Footer />
      
      {/* Property Map Modal */}
      <PropertyMap 
        isOpen={showMap} 
        onClose={() => setShowMap(false)}
        searchLocation={searchLocation}
      />
    </div>
  );
};

export default Homepage;