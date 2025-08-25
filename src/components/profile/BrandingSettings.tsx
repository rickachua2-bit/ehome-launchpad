import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  Star, 
  Upload, 
  Image as ImageIcon, 
  Eye, 
  Settings,
  Building2,
  Camera,
  Palette
} from 'lucide-react';
import { toast } from 'sonner';

export const BrandingSettings = () => {
  const [profileSettings, setProfileSettings] = useState({
    displayPreference: 'agent_name', // 'agent_name' | 'company_name'
    featuredProperties: true,
    profileVisibility: true
  });

  const [logos, setLogos] = useState({
    profileImage: null as string | null,
    businessLogo: null as string | null,
    bannerImage: null as string | null
  });

  const handleImageUpload = (type: 'profileImage' | 'businessLogo' | 'bannerImage', file: File | null) => {
    if (!file) return;

    // In a real app, you would upload to storage here
    const imageUrl = URL.createObjectURL(file);
    setLogos(prev => ({ ...prev, [type]: imageUrl }));
    toast.success(`${type === 'profileImage' ? 'Profile photo' : type === 'businessLogo' ? 'Business logo' : 'Banner image'} uploaded successfully`);
  };

  const handleSaveSettings = () => {
    // In a real app, you would save to the database here
    toast.success('Branding settings saved successfully');
  };

  return (
    <div className="space-y-6">
      {/* Profile Images */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ImageIcon className="h-5 w-5" />
            Profile Images & Logo
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Profile Photo */}
          <div className="space-y-4">
            <h3 className="font-semibold">Profile Photo</h3>
            <div className="flex items-center gap-4">
              <Avatar className="h-20 w-20">
                <AvatarImage src={logos.profileImage || undefined} />
                <AvatarFallback className="text-lg">
                  <Camera className="h-8 w-8" />
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <p className="text-sm text-muted-foreground mb-2">
                  Upload a professional headshot. This will appear on your profile and property listings.
                </p>
                <Input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageUpload('profileImage', e.target.files?.[0] || null)}
                  className="w-full"
                />
              </div>
            </div>
          </div>

          {/* Business Logo */}
          <div className="space-y-4">
            <h3 className="font-semibold">Business Logo</h3>
            <div className="flex items-center gap-4">
              <div className="h-20 w-20 border-2 border-dashed border-muted-foreground/25 rounded-lg flex items-center justify-center bg-muted/50">
                {logos.businessLogo ? (
                  <img src={logos.businessLogo} alt="Business logo" className="h-full w-full object-contain rounded-lg" />
                ) : (
                  <Building2 className="h-8 w-8 text-muted-foreground" />
                )}
              </div>
              <div className="flex-1">
                <p className="text-sm text-muted-foreground mb-2">
                  Upload your company or personal brand logo. This will appear alongside your listings.
                </p>
                <Input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageUpload('businessLogo', e.target.files?.[0] || null)}
                  className="w-full"
                />
              </div>
            </div>
          </div>

          {/* Banner Image */}
          <div className="space-y-4">
            <h3 className="font-semibold">Profile Banner</h3>
            <div className="space-y-3">
              <div className="h-32 w-full border-2 border-dashed border-muted-foreground/25 rounded-lg flex items-center justify-center bg-muted/50">
                {logos.bannerImage ? (
                  <img src={logos.bannerImage} alt="Profile banner" className="h-full w-full object-cover rounded-lg" />
                ) : (
                  <div className="text-center">
                    <Palette className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">No banner image</p>
                  </div>
                )}
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-2">
                  Upload a banner image for your profile header. Recommended size: 1200x300px
                </p>
                <Input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageUpload('bannerImage', e.target.files?.[0] || null)}
                  className="w-full"
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Display Preferences */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Display Preferences
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Name Display */}
          <div className="space-y-4">
            <div>
              <h3 className="font-semibold mb-2">Public Display Name</h3>
              <p className="text-sm text-muted-foreground">
                Choose how your name appears on property listings and your public profile
              </p>
            </div>
            
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <input
                  type="radio"
                  id="agent_name"
                  name="displayPreference"
                  value="agent_name"
                  checked={profileSettings.displayPreference === 'agent_name'}
                  onChange={(e) => setProfileSettings({ ...profileSettings, displayPreference: e.target.value })}
                  className="h-4 w-4"
                />
                <Label htmlFor="agent_name" className="flex-1">
                  <div>
                    <p className="font-medium">Agent Name</p>
                    <p className="text-sm text-muted-foreground">Display your personal name (e.g., "John Doe")</p>
                  </div>
                </Label>
              </div>
              
              <div className="flex items-center space-x-2">
                <input
                  type="radio"
                  id="company_name"
                  name="displayPreference"
                  value="company_name"
                  checked={profileSettings.displayPreference === 'company_name'}
                  onChange={(e) => setProfileSettings({ ...profileSettings, displayPreference: e.target.value })}
                  className="h-4 w-4"
                />
                <Label htmlFor="company_name" className="flex-1">
                  <div>
                    <p className="font-medium">Company/Business Name</p>
                    <p className="text-sm text-muted-foreground">Display your company name (e.g., "ABC Realty")</p>
                  </div>
                </Label>
              </div>
            </div>
          </div>

          {/* Featured Properties */}
          <div className="flex items-center justify-between p-4 border rounded-lg">
            <div className="flex items-center gap-3">
              <Star className="h-5 w-5 text-amber-500" />
              <div>
                <h3 className="font-semibold">Featured Properties</h3>
                <p className="text-sm text-muted-foreground">
                  Highlight your best properties at the top of your profile
                </p>
              </div>
            </div>
            <Switch
              checked={profileSettings.featuredProperties}
              onCheckedChange={(value) => setProfileSettings({ ...profileSettings, featuredProperties: value })}
            />
          </div>

          {/* Profile Visibility */}
          <div className="flex items-center justify-between p-4 border rounded-lg">
            <div className="flex items-center gap-3">
              <Eye className="h-5 w-5 text-primary" />
              <div>
                <h3 className="font-semibold">Public Profile Visibility</h3>
                <p className="text-sm text-muted-foreground">
                  Allow your profile to be discovered by potential clients
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {profileSettings.profileVisibility && (
                <Badge className="bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-300">
                  Public
                </Badge>
              )}
              <Switch
                checked={profileSettings.profileVisibility}
                onCheckedChange={(value) => setProfileSettings({ ...profileSettings, profileVisibility: value })}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Professional Appearance */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Star className="h-5 w-5" />
            Professional Appearance Tips
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4">
            <div className="p-4 bg-primary/5 rounded-lg border border-primary/20">
              <h4 className="font-semibold text-primary mb-2">Profile Photo Best Practices</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Use a high-quality, professional headshot</li>
                <li>• Dress professionally and smile naturally</li>
                <li>• Ensure good lighting and clear image quality</li>
                <li>• Keep the background simple and uncluttered</li>
              </ul>
            </div>
            
            <div className="p-4 bg-emerald-50 dark:bg-emerald-950/20 rounded-lg border border-emerald-200 dark:border-emerald-800">
              <h4 className="font-semibold text-emerald-800 dark:text-emerald-200 mb-2">Branding Tips</h4>
              <ul className="text-sm text-emerald-700 dark:text-emerald-300 space-y-1">
                <li>• Maintain consistent branding across all images</li>
                <li>• Use your business colors in logos and banners</li>
                <li>• Keep text in images minimal and readable</li>
                <li>• Ensure all images are high resolution</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button onClick={handleSaveSettings} className="flex items-center gap-2">
          <Upload className="h-4 w-4" />
          Save Branding Settings
        </Button>
      </div>
    </div>
  );
};