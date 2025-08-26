import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { VendorTierUpgradeModal } from '@/components/VendorTierUpgradeModal';
import { 
  User, 
  Building2, 
  Mail, 
  Phone, 
  MapPin, 
  FileText, 
  Upload, 
  Camera,
  Save,
  Shield,
  Star,
  Crown,
  Zap,
  AlertCircle,
  CheckCircle2,
  Clock,
  TrendingUp,
  Image as ImageIcon
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';

interface VendorProfile {
  id: string;
  user_id: string;
  business_name: string;
  business_type: string;
  contact_person: string;
  email: string;
  phone: string;
  address: string;
  description: string | null;
  logo_url: string | null;
  business_registration: string | null;
  is_verified: boolean;
  is_active: boolean;
  rating: number;
  total_reviews: number;
  total_sales: number;
  tier: 'tier_1_basic' | 'tier_2_verified' | 'tier_3_trusted';
  username: string | null;
  storefront_banner: string | null;
  about_vendor: string | null;
  contact_phone: string | null;
  business_address: string | null;
  verification_documents: any;
  shipping_policy: string;
  return_policy: string;
  government_id_type: string | null;
  government_id_number: string | null;
}

export default function VendorProfile() {
  const [profile, setProfile] = useState<VendorProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('basic');
  const [logoUploading, setLogoUploading] = useState(false);
  const [bannerUploading, setBannerUploading] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);

  useEffect(() => {
    const initializeAuth = async () => {
      // Check if user is already authenticated
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        fetchVendorProfile();
      } else {
        setLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const fetchVendorProfile = async () => {
    try {
      setLoading(true);
      
      // Wait for auth to be ready
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      
      if (authError) {
        console.error('Auth error:', authError);
        throw new Error('Authentication failed');
      }
      
      if (!user) {
        console.error('No user found');
        throw new Error('Please log in to access your profile');
      }

      console.log('Fetching vendor profile for user:', user.id);

      const { data, error } = await supabase
        .from('vendors')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (error) {
        console.error('Vendor fetch error:', error);
        if (error.code === 'PGRST116') {
          // Auto-create vendor profile if missing (fallback for edge cases)
          console.log('Creating missing vendor profile...');
          const vendorData = {
            user_id: user.id,
            business_name: user.user_metadata?.name || user.email,
            business_type: 'General Services',
            contact_person: user.user_metadata?.name || user.email,
            email: user.email,
            phone: user.user_metadata?.phone || '',
            address: '',
            tier: 'tier_1_basic' as const,
            is_verified: true,
            is_active: true
          };
          
          const { data: newVendor, error: createError } = await supabase
            .from('vendors')
            .insert(vendorData)
            .select()
            .single();
            
          if (createError) {
            throw new Error('Failed to create vendor profile. Please contact support.');
          }
          
          setProfile(newVendor);
          return;
        }
        throw error;
      }
      
      console.log('Vendor profile loaded:', data);
      setProfile(data);
    } catch (error: any) {
      console.error('Error fetching vendor profile:', error);
      toast.error(error.message || 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!profile) return;

    try {
      setSaving(true);
      const { error } = await supabase
        .from('vendors')
        .update({
          business_name: profile.business_name,
          business_type: profile.business_type,
          contact_person: profile.contact_person,
          email: profile.email,
          phone: profile.phone,
          address: profile.address,
          description: profile.description,
          about_vendor: profile.about_vendor,
          contact_phone: profile.contact_phone,
          business_address: profile.business_address,
          username: profile.username,
          shipping_policy: profile.shipping_policy,
          return_policy: profile.return_policy,
          government_id_type: profile.government_id_type,
          government_id_number: profile.government_id_number,
          updated_at: new Date().toISOString()
        })
        .eq('id', profile.id);

      if (error) throw error;
      
      toast.success('Profile updated successfully!');
    } catch (error: any) {
      console.error('Error updating profile:', error);
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleImageUpload = async (file: File, type: 'logo' | 'banner') => {
    if (!profile) return;

    try {
      type === 'logo' ? setLogoUploading(true) : setBannerUploading(true);
      
      const fileExt = file.name.split('.').pop();
      const fileName = `${profile.id}_${type}_${Date.now()}.${fileExt}`;
      const filePath = `${profile.id}/${fileName}`; // Use vendor ID as folder

      const { error: uploadError } = await supabase.storage
        .from('vendor-uploads')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('vendor-uploads')
        .getPublicUrl(filePath);

      const updateField = type === 'logo' ? 'logo_url' : 'storefront_banner';
      
      const { error: updateError } = await supabase
        .from('vendors')
        .update({ [updateField]: publicUrl })
        .eq('id', profile.id);

      if (updateError) throw updateError;

      setProfile(prev => prev ? { ...prev, [updateField]: publicUrl } : null);
      toast.success(`${type === 'logo' ? 'Logo' : 'Banner'} updated successfully!`);
      
    } catch (error: any) {
      console.error(`Error uploading ${type}:`, error);
      toast.error(`Failed to upload ${type}`);
    } finally {
      type === 'logo' ? setLogoUploading(false) : setBannerUploading(false);
    }
  };

  const getTierInfo = (tier: string) => {
    switch (tier) {
      case 'tier_1_basic':
        return { label: 'Basic', color: 'bg-muted text-muted-foreground', icon: User, limit: 20 };
      case 'tier_2_verified':
        return { label: 'Verified', color: 'bg-success/10 text-success', icon: Shield, limit: 50 };
      case 'tier_3_trusted':
        return { label: 'Trusted', color: 'bg-accent/10 text-accent-foreground', icon: Crown, limit: 'Unlimited' };
      default:
        return { label: 'Basic', color: 'bg-muted text-muted-foreground', icon: User, limit: 20 };
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-secondary/30 px-4 py-6">
        <div className="max-w-4xl mx-auto">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-muted rounded w-1/4"></div>
            <div className="h-96 bg-muted rounded-xl"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-secondary/30 flex items-center justify-center px-4">
        <div className="text-center p-8 bg-card rounded-2xl shadow-medium max-w-md w-full">
          <AlertCircle className="w-16 h-16 text-destructive mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-foreground mb-2">Profile Not Found</h2>
          <p className="text-muted-foreground mb-6">Unable to load your vendor profile.</p>
          <Button onClick={fetchVendorProfile}>Try Again</Button>
        </div>
      </div>
    );
  }

  const tierInfo = getTierInfo(profile.tier);

  return (
    <div className="min-h-screen bg-secondary/30">
      <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        {/* Header */}
        <div className="bg-card rounded-2xl p-6 shadow-soft border">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <h1 className="text-2xl lg:text-3xl font-bold text-foreground mb-2">Vendor Profile</h1>
              <p className="text-muted-foreground">Manage your business information and settings</p>
              
              <div className="flex flex-wrap items-center gap-3 mt-4">
                <Badge className={tierInfo.color}>
                  <tierInfo.icon className="w-3 h-3 mr-1" />
                  {tierInfo.label} Tier
                </Badge>
                
                {profile.tier !== 'tier_3_trusted' && (
                  <Button 
                    size="sm" 
                    onClick={() => setShowUpgradeModal(true)}
                    className="ml-3"
                  >
                    <TrendingUp className="h-4 w-4 mr-2" />
                    Upgrade Tier
                  </Button>
                )}
                {profile.is_verified && (
                  <Badge className="bg-success/10 text-success">
                    <CheckCircle2 className="w-3 h-3 mr-1" />
                    Verified
                  </Badge>
                )}
                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                  <Star className="w-4 h-4 text-accent fill-current" />
                  <span className="font-medium">{profile.rating.toFixed(1)}</span>
                  <span>• {profile.total_reviews} reviews</span>
                </div>
              </div>
            </div>
            
            <div className="flex gap-3">
              <Link to={`/vendor/${profile.username || profile.id}`} target="_blank">
                <Button variant="outline">
                  <ImageIcon className="w-4 h-4 mr-2" />
                  View Storefront
                </Button>
              </Link>
              <Button onClick={handleSave} disabled={saving} className="bg-primary hover:bg-primary/90">
                <Save className="w-4 h-4 mr-2" />
                {saving ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </div>
        </div>

        {/* Tier Upgrade Banner */}
        {profile.tier !== 'tier_3_trusted' && (
          <div className="bg-accent/10 border border-accent/20 rounded-xl p-4">
            <div className="flex items-center gap-3">
              <Zap className="w-5 h-5 text-accent" />
              <div className="flex-1">
                <h3 className="font-medium text-accent-foreground">Upgrade Your Tier</h3>
                <p className="text-sm text-muted-foreground">
                  Get verified to unlock more features and increase your product limit to {tierInfo.limit === 'Unlimited' ? 'unlimited' : '50 products'}
                </p>
              </div>
              <Button 
                className="bg-accent hover:bg-accent/90 text-accent-foreground"
                onClick={() => setShowUpgradeModal(true)}
              >
                Upgrade Now
              </Button>
            </div>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="bg-card rounded-xl border">
          <div className="flex overflow-x-auto p-1">
            {[
              { id: 'basic', label: 'Basic Info', icon: User },
              { id: 'business', label: 'Business Details', icon: Building2 },
              { id: 'media', label: 'Media & Branding', icon: Camera },
              { id: 'policies', label: 'Policies', icon: FileText },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-colors whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tab Content */}
        <Card className="shadow-soft border-0">
          <CardContent className="p-6">
            {activeTab === 'basic' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-4">Basic Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="business_name">Business Name *</Label>
                      <Input
                        id="business_name"
                        value={profile.business_name}
                        onChange={(e) => setProfile(prev => prev ? { ...prev, business_name: e.target.value } : null)}
                        placeholder="Your business name"
                      />
                    </div>
                    <div>
                      <Label htmlFor="username">Username (Storefront URL)</Label>
                      <Input
                        id="username"
                        value={profile.username || ''}
                        onChange={(e) => setProfile(prev => prev ? { ...prev, username: e.target.value } : null)}
                        placeholder="unique-username"
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        Your storefront will be at: ehomes.com/vendor/{profile.username || 'your-username'}
                      </p>
                    </div>
                    <div>
                      <Label htmlFor="contact_person">Contact Person *</Label>
                      <Input
                        id="contact_person"
                        value={profile.contact_person}
                        onChange={(e) => setProfile(prev => prev ? { ...prev, contact_person: e.target.value } : null)}
                        placeholder="Full name"
                      />
                    </div>
                    <div>
                      <Label htmlFor="email">Email Address *</Label>
                      <Input
                        id="email"
                        type="email"
                        value={profile.email}
                        onChange={(e) => setProfile(prev => prev ? { ...prev, email: e.target.value } : null)}
                        placeholder="business@example.com"
                      />
                    </div>
                    <div>
                      <Label htmlFor="phone">Phone Number *</Label>
                      <Input
                        id="phone"
                        value={profile.phone}
                        onChange={(e) => setProfile(prev => prev ? { ...prev, phone: e.target.value } : null)}
                        placeholder="+234 800 123 4567"
                      />
                    </div>
                    <div>
                      <Label htmlFor="contact_phone">Alternative Phone</Label>
                      <Input
                        id="contact_phone"
                        value={profile.contact_phone || ''}
                        onChange={(e) => setProfile(prev => prev ? { ...prev, contact_phone: e.target.value } : null)}
                        placeholder="+234 800 123 4567"
                      />
                    </div>
                  </div>
                </div>

                <Separator />

                <div>
                  <Label htmlFor="description">Business Description</Label>
                  <Textarea
                    id="description"
                    value={profile.description || ''}
                    onChange={(e) => setProfile(prev => prev ? { ...prev, description: e.target.value } : null)}
                    placeholder="Tell customers about your business..."
                    rows={4}
                  />
                </div>
              </div>
            )}

            {activeTab === 'business' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-4">Business Details</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="business_type">Business Type *</Label>
                      <Input
                        id="business_type"
                        value={profile.business_type}
                        onChange={(e) => setProfile(prev => prev ? { ...prev, business_type: e.target.value } : null)}
                        placeholder="e.g., Electronics, Fashion, Home & Garden"
                      />
                    </div>
                    <div>
                      <Label htmlFor="business_registration">Business Registration Number</Label>
                      <Input
                        id="business_registration"
                        value={profile.business_registration || ''}
                        onChange={(e) => setProfile(prev => prev ? { ...prev, business_registration: e.target.value } : null)}
                        placeholder="CAC registration number"
                      />
                    </div>
                    <div>
                      <Label htmlFor="government_id_type">Government ID Type</Label>
                      <Input
                        id="government_id_type"
                        value={profile.government_id_type || ''}
                        onChange={(e) => setProfile(prev => prev ? { ...prev, government_id_type: e.target.value } : null)}
                        placeholder="e.g., National ID, Driver's License"
                      />
                    </div>
                    <div>
                      <Label htmlFor="government_id_number">Government ID Number</Label>
                      <Input
                        id="government_id_number"
                        value={profile.government_id_number || ''}
                        onChange={(e) => setProfile(prev => prev ? { ...prev, government_id_number: e.target.value } : null)}
                        placeholder="ID number"
                      />
                    </div>
                  </div>
                </div>

                <Separator />

                <div>
                  <h4 className="font-medium text-foreground mb-3">Addresses</h4>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="address">Primary Address *</Label>
                      <Textarea
                        id="address"
                        value={profile.address}
                        onChange={(e) => setProfile(prev => prev ? { ...prev, address: e.target.value } : null)}
                        placeholder="Your primary business address"
                        rows={2}
                      />
                    </div>
                    <div>
                      <Label htmlFor="business_address">Business Address</Label>
                      <Textarea
                        id="business_address"
                        value={profile.business_address || ''}
                        onChange={(e) => setProfile(prev => prev ? { ...prev, business_address: e.target.value } : null)}
                        placeholder="Physical business location (if different)"
                        rows={2}
                      />
                    </div>
                  </div>
                </div>

                <Separator />

                <div>
                  <Label htmlFor="about_vendor">About Your Business</Label>
                  <Textarea
                    id="about_vendor"
                    value={profile.about_vendor || ''}
                    onChange={(e) => setProfile(prev => prev ? { ...prev, about_vendor: e.target.value } : null)}
                    placeholder="Tell customers more about your business story, values, and what makes you unique..."
                    rows={6}
                  />
                </div>
              </div>
            )}

            {activeTab === 'media' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-4">Media & Branding</h3>
                  
                  {/* Logo Upload */}
                  <div className="space-y-4">
                    <div>
                      <Label>Business Logo</Label>
                      <div className="flex items-center gap-4 mt-2">
                        {profile.logo_url ? (
                          <img 
                            src={profile.logo_url} 
                            alt="Business Logo" 
                            className="w-20 h-20 object-cover rounded-lg border"
                          />
                        ) : (
                          <div className="w-20 h-20 bg-secondary/50 rounded-lg border flex items-center justify-center">
                            <ImageIcon className="w-8 h-8 text-muted-foreground" />
                          </div>
                        )}
                        <div>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) handleImageUpload(file, 'logo');
                            }}
                            className="hidden"
                            id="logo-upload"
                          />
                          <Label htmlFor="logo-upload" className="cursor-pointer">
                            <Button variant="outline" disabled={logoUploading} asChild>
                              <span>
                                <Upload className="w-4 h-4 mr-2" />
                                {logoUploading ? 'Uploading...' : 'Upload Logo'}
                              </span>
                            </Button>
                          </Label>
                          <p className="text-xs text-muted-foreground mt-1">
                            Recommended: 200x200px, PNG or JPG
                          </p>
                        </div>
                      </div>
                    </div>

                    <Separator />

                    {/* Banner Upload */}
                    <div>
                      <Label>Storefront Banner</Label>
                      <div className="mt-2">
                        {profile.storefront_banner ? (
                          <img 
                            src={profile.storefront_banner} 
                            alt="Storefront Banner" 
                            className="w-full h-32 object-cover rounded-lg border"
                          />
                        ) : (
                          <div className="w-full h-32 bg-secondary/50 rounded-lg border flex items-center justify-center">
                            <ImageIcon className="w-12 h-12 text-muted-foreground" />
                          </div>
                        )}
                        <div className="mt-3">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) handleImageUpload(file, 'banner');
                            }}
                            className="hidden"
                            id="banner-upload"
                          />
                          <Label htmlFor="banner-upload" className="cursor-pointer">
                            <Button variant="outline" disabled={bannerUploading} asChild>
                              <span>
                                <Upload className="w-4 h-4 mr-2" />
                                {bannerUploading ? 'Uploading...' : 'Upload Banner'}
                              </span>
                            </Button>
                          </Label>
                          <p className="text-xs text-muted-foreground mt-1">
                            Recommended: 1200x400px, PNG or JPG
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'policies' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-4">Business Policies</h3>
                  
                  <div className="space-y-6">
                    <div>
                      <Label htmlFor="shipping_policy">Shipping Policy</Label>
                      <Textarea
                        id="shipping_policy"
                        value={profile.shipping_policy}
                        onChange={(e) => setProfile(prev => prev ? { ...prev, shipping_policy: e.target.value } : null)}
                        placeholder="Describe your shipping methods, costs, and delivery times..."
                        rows={5}
                      />
                    </div>

                    <div>
                      <Label htmlFor="return_policy">Return Policy</Label>
                      <Textarea
                        id="return_policy"
                        value={profile.return_policy}
                        onChange={(e) => setProfile(prev => prev ? { ...prev, return_policy: e.target.value } : null)}
                        placeholder="Describe your return and refund policy..."
                        rows={5}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Verification Status */}
        <Card className="shadow-soft border-0">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary" />
              Verification Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-center gap-3 p-3 bg-secondary/30 rounded-lg">
                {profile.is_verified ? (
                  <CheckCircle2 className="w-5 h-5 text-success" />
                ) : (
                  <Clock className="w-5 h-5 text-muted-foreground" />
                )}
                <div>
                  <p className="font-medium text-sm">Account Verification</p>
                  <p className="text-xs text-muted-foreground">
                    {profile.is_verified ? 'Verified' : 'Pending'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 bg-secondary/30 rounded-lg">
                <Clock className="w-5 h-5 text-muted-foreground" />
                <div>
                  <p className="font-medium text-sm">Document Verification</p>
                  <p className="text-xs text-muted-foreground">Pending</p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 bg-secondary/30 rounded-lg">
                <Clock className="w-5 h-5 text-muted-foreground" />
                <div>
                  <p className="font-medium text-sm">Business Verification</p>
                  <p className="text-xs text-muted-foreground">Pending</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <VendorTierUpgradeModal
          isOpen={showUpgradeModal}
          onClose={() => setShowUpgradeModal(false)}
          currentTier={profile.tier}
          onUpgradeSuccess={() => {
            fetchVendorProfile();
            setShowUpgradeModal(false);
          }}
        />
      </div>
    </div>
  );
}