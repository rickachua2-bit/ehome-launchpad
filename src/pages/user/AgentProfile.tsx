import { useState, useEffect } from 'react';
import { useCustomAuth } from '@/hooks/useCustomAuth';
import { useVerifications } from '@/hooks/useVerifications';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { 
  User, 
  Building2, 
  Shield, 
  Settings, 
  Upload, 
  Camera,
  Star,
  TrendingUp,
  DollarSign,
  Eye,
  Edit
} from 'lucide-react';
import { ProfileOverview } from '@/components/profile/ProfileOverview';
import { PersonalInfo } from '@/components/profile/PersonalInfo';
import { KYCVerification } from '@/components/profile/KYCVerification';
import { SecuritySettings } from '@/components/profile/SecuritySettings';
import { BrandingSettings } from '@/components/profile/BrandingSettings';

const AgentProfile = () => {
  const { user } = useCustomAuth();
  const { getVerificationProgress, getVerificationLevel, getVerificationBadges } = useVerifications();
  const [activeTab, setActiveTab] = useState('overview');

  const verificationProgress = getVerificationProgress();
  const verificationLevel = getVerificationLevel();
  const badges = getVerificationBadges();

  const [stats, setStats] = useState({
    propertiesListed: 0,
    dealsClosed: 0,
    earnings: 0
  });

  useEffect(() => {
    const fetchAgentStats = async () => {
      if (!user?.id) return;

      try {
        const { data: agentData } = await supabase
          .from('agents')
          .select('completed_transactions, user_id')
          .eq('user_id', user.id)
          .single();

        const { count: propertiesCount } = await supabase
          .from('properties')
          .select('*', { count: 'exact', head: true })
          .eq('agent_id', user.id);

        const { data: walletData } = await supabase
          .from('wallet_transactions')
          .select('amount')
          .eq('user_id', user.id)
          .eq('transaction_type', 'credit')
          .eq('status', 'completed');

        const totalEarnings = walletData?.reduce((sum, t) => sum + (t.amount || 0), 0) || 0;

        setStats({
          propertiesListed: propertiesCount || 0,
          dealsClosed: agentData?.completed_transactions || 0,
          earnings: totalEarnings
        });
      } catch (error) {
        console.error('Error fetching agent stats:', error);
      }
    };

    fetchAgentStats();
  }, [user?.id]);

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-2xl font-bold">Profile & Settings</h1>
        <p className="text-muted-foreground">
          Manage your professional profile, verification status, and account settings
        </p>
      </div>

      {/* Quick Stats Card */}
      <Card className="bg-gradient-to-r from-primary/5 to-primary/10 border-primary/20">
        <CardContent className="p-6">
          <div className="flex items-center gap-4 mb-4">
            <Avatar className="h-16 w-16">
              <AvatarImage src={undefined} />
              <AvatarFallback className="text-lg">
                {user?.email?.charAt(0)?.toUpperCase() || 'U'}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h2 className="text-xl font-semibold">{user?.email?.split('@')[0] || 'Your Name'}</h2>
              <p className="text-muted-foreground">{user?.email}</p>
              <div className="flex items-center gap-2 mt-2">
                <Badge variant="secondary" className="text-xs">Agent</Badge>
                {verificationLevel === 'premium' && (
                  <Badge className="bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-300 text-xs">
                    ✓ Fully Verified
                  </Badge>
                )}
                {verificationLevel === 'basic' && (
                  <Badge variant="outline" className="text-xs">
                    ✓ Basic Verified
                  </Badge>
                )}
              </div>
            </div>
            <Button variant="outline" size="sm">
              <Camera className="h-4 w-4 mr-2" />
              Change Photo
            </Button>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center p-3 bg-background/50 rounded-lg">
              <div className="flex items-center justify-center mb-1">
                <Building2 className="h-4 w-4 text-primary mr-1" />
                <span className="font-semibold">{stats.propertiesListed}</span>
              </div>
              <p className="text-xs text-muted-foreground">Properties Listed</p>
            </div>
            <div className="text-center p-3 bg-background/50 rounded-lg">
              <div className="flex items-center justify-center mb-1">
                <TrendingUp className="h-4 w-4 text-emerald-600 mr-1" />
                <span className="font-semibold">{stats.dealsClosed}</span>
              </div>
              <p className="text-xs text-muted-foreground">Deals Closed</p>
            </div>
            <div className="text-center p-3 bg-background/50 rounded-lg">
              <div className="flex items-center justify-center mb-1">
                <DollarSign className="h-4 w-4 text-green-600 mr-1" />
                <span className="font-semibold">₦{stats.earnings.toLocaleString()}</span>
              </div>
              <p className="text-xs text-muted-foreground">Total Earnings</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Verification Progress */}
      {verificationLevel !== 'premium' && (
        <Card className="border-amber-200 bg-amber-50 dark:bg-amber-950/20 dark:border-amber-800">
          <CardContent className="p-4">
            <div className="flex items-center gap-3 mb-3">
              <Shield className="h-5 w-5 text-amber-600" />
              <div>
                <h3 className="font-medium text-amber-900 dark:text-amber-100">
                  Complete Your Verification
                </h3>
                <p className="text-sm text-amber-700 dark:text-amber-200">
                  Unlock premium features and build buyer trust
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Progress value={verificationProgress} className="flex-1" />
              <span className="text-sm font-medium text-amber-800 dark:text-amber-200">
                {verificationProgress}%
              </span>
            </div>
            <div className="flex flex-wrap gap-2 mt-3">
              {badges.map((badge, index) => (
                <Badge key={index} variant="secondary" className="text-xs">
                  {badge}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview" className="flex items-center gap-2">
            <User className="h-4 w-4" />
            <span className="hidden sm:inline">Overview</span>
          </TabsTrigger>
          <TabsTrigger value="personal" className="flex items-center gap-2">
            <Edit className="h-4 w-4" />
            <span className="hidden sm:inline">Personal</span>
          </TabsTrigger>
          <TabsTrigger value="kyc" className="flex items-center gap-2">
            <Shield className="h-4 w-4" />
            <span className="hidden sm:inline">KYC</span>
          </TabsTrigger>
          <TabsTrigger value="security" className="flex items-center gap-2">
            <Settings className="h-4 w-4" />
            <span className="hidden sm:inline">Security</span>
          </TabsTrigger>
          <TabsTrigger value="branding" className="flex items-center gap-2">
            <Star className="h-4 w-4" />
            <span className="hidden sm:inline">Branding</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <ProfileOverview />
        </TabsContent>

        <TabsContent value="personal" className="space-y-6">
          <PersonalInfo />
        </TabsContent>

        <TabsContent value="kyc" className="space-y-6">
          <KYCVerification />
        </TabsContent>

        <TabsContent value="security" className="space-y-6">
          <SecuritySettings />
        </TabsContent>

        <TabsContent value="branding" className="space-y-6">
          <BrandingSettings />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AgentProfile;