import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Gift, Copy, Share2, Users, DollarSign, CheckCircle2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useCustomAuth } from "@/hooks/useCustomAuth";
import { formatCurrency } from "@/lib/utils";

interface ReferralData {
  referral_code: string;
  total_referrals: number;
  total_earnings: number;
  pending_referrals: number;
}

export const InsuranceReferralProgram = () => {
  const [referralData, setReferralData] = useState<ReferralData | null>(null);
  const [loading, setLoading] = useState(true);
  const { user } = useCustomAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (user) {
      fetchReferralData();
    }
  }, [user]);

  const fetchReferralData = async () => {
    if (!user) return;

    try {
      // Check if user has a referral code
      const { data: existingCode, error: checkError } = await supabase
        .from('insurance_referrals')
        .select('referral_code')
        .eq('referrer_user_id', user.id)
        .limit(1)
        .single();

      let code = existingCode?.referral_code;

      // If no code exists, generate one
      if (!code) {
        const { data: newCode, error: generateError } = await supabase
          .rpc('generate_referral_code');

        if (generateError) throw generateError;

        // Insert new referral code
        const { error: insertError } = await supabase
          .from('insurance_referrals')
          .insert({
            referrer_user_id: user.id,
            referral_code: newCode,
          });

        if (insertError) throw insertError;
        code = newCode;
      }

      // Fetch referral statistics
      const { data: referrals, error: statsError } = await supabase
        .from('insurance_referrals')
        .select('*')
        .eq('referrer_user_id', user.id);

      if (statsError) throw statsError;

      const total = referrals?.length || 0;
      const completed = referrals?.filter((r) => r.status === 'completed').length || 0;
      const pending = referrals?.filter((r) => r.status === 'pending').length || 0;
      const earnings = referrals
        ?.filter((r) => r.status === 'completed')
        .reduce((sum, r) => sum + Number(r.reward_amount), 0) || 0;

      setReferralData({
        referral_code: code,
        total_referrals: total,
        total_earnings: earnings,
        pending_referrals: pending,
      });
    } catch (error) {
      console.error('Error fetching referral data:', error);
      toast({
        title: "Error",
        description: "Could not load referral data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const copyReferralCode = () => {
    if (referralData?.referral_code) {
      navigator.clipboard.writeText(referralData.referral_code);
      toast({
        title: "Copied!",
        description: "Referral code copied to clipboard",
      });
    }
  };

  const shareReferral = () => {
    if (referralData?.referral_code) {
      const text = `Get ₦500 off your first insurance policy! Use my referral code: ${referralData.referral_code}`;
      if (navigator.share) {
        navigator.share({
          title: "Join eHomes Insurance",
          text: text,
        });
      } else {
        navigator.clipboard.writeText(text);
        toast({
          title: "Copied!",
          description: "Share message copied to clipboard",
        });
      }
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-12 text-center">
          <div className="animate-pulse">Loading referral program...</div>
        </CardContent>
      </Card>
    );
  }

  if (!user) {
    return (
      <Card>
        <CardContent className="p-12 text-center">
          <p className="text-muted-foreground">Please log in to access the referral program</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="bg-gradient-to-r from-primary/10 via-primary/5 to-background border-primary/20">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Gift className="h-6 w-6 text-primary" />
            <CardTitle>Refer Friends, Earn Rewards</CardTitle>
          </div>
          <CardDescription>
            Share insurance protection with friends and family. You both get ₦500 off!
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Referral Code */}
          <div>
            <label className="text-sm font-medium mb-2 block">Your Referral Code</label>
            <div className="flex gap-2">
              <Input
                value={referralData?.referral_code || ''}
                readOnly
                className="font-mono text-lg"
              />
              <Button onClick={copyReferralCode} variant="outline" size="icon">
                <Copy className="h-4 w-4" />
              </Button>
              <Button onClick={shareReferral} variant="default" className="gap-2">
                <Share2 className="h-4 w-4" />
                Share
              </Button>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
            <div className="bg-background/50 rounded-lg p-4 border">
              <div className="flex items-center gap-2 text-muted-foreground mb-1">
                <Users className="h-4 w-4" />
                <span className="text-sm">Total Referrals</span>
              </div>
              <p className="text-2xl font-bold">{referralData?.total_referrals || 0}</p>
            </div>

            <div className="bg-background/50 rounded-lg p-4 border">
              <div className="flex items-center gap-2 text-muted-foreground mb-1">
                <DollarSign className="h-4 w-4" />
                <span className="text-sm">Total Earnings</span>
              </div>
              <p className="text-2xl font-bold text-success">
                {formatCurrency(referralData?.total_earnings || 0)}
              </p>
            </div>

            <div className="bg-background/50 rounded-lg p-4 border">
              <div className="flex items-center gap-2 text-muted-foreground mb-1">
                <CheckCircle2 className="h-4 w-4" />
                <span className="text-sm">Pending</span>
              </div>
              <p className="text-2xl font-bold text-warning">
                {referralData?.pending_referrals || 0}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* How it Works */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">How It Works</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                1
              </div>
              <div>
                <h4 className="font-semibold mb-1">Share Your Code</h4>
                <p className="text-sm text-muted-foreground">
                  Send your unique referral code to friends and family
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                2
              </div>
              <div>
                <h4 className="font-semibold mb-1">They Purchase Insurance</h4>
                <p className="text-sm text-muted-foreground">
                  Your friend uses your code and gets ₦500 off their first policy
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                3
              </div>
              <div>
                <h4 className="font-semibold mb-1">You Both Earn Rewards</h4>
                <p className="text-sm text-muted-foreground">
                  You get ₦500 credit added to your wallet to use on your next premium payment
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};