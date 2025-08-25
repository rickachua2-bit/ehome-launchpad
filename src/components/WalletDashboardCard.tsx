import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useWallet } from '@/hooks/useWallet';
import { Wallet, Plus, TrendingUp, ArrowUpRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const WalletDashboardCard = () => {
  const { wallet, loading } = useWallet();
  const navigate = useNavigate();

  if (loading) {
    return (
      <Card className="card-elevated">
        <CardContent className="p-6">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const balance = wallet?.balance || 0;
  const currency = wallet?.currency || 'NGN';
  
  // Mock recent activity
  const recentActivity = {
    change: '+12.5%',
    trend: 'up' as const,
    description: 'vs last month'
  };

  return (
    <Card className="card-elevated hover:shadow-primary/20 transition-all duration-300 cursor-pointer" onClick={() => navigate('/dashboard/user/wallet')}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between text-base">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-primary/10 rounded-full">
              <Wallet className="w-4 h-4 text-primary" />
            </div>
            Wallet Balance
          </div>
          <ArrowUpRight className="w-4 h-4 text-muted-foreground" />
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="space-y-4">
          <div>
            <div className="text-2xl font-bold text-foreground">
              ₦{balance.toLocaleString()}
            </div>
            <div className={`flex items-center gap-1 text-sm ${
              recentActivity.trend === 'up' ? 'text-success' : 'text-destructive'
            }`}>
              <TrendingUp className={`w-3 h-3 ${
                recentActivity.trend !== 'up' ? 'rotate-180' : ''
              }`} />
              <span>{recentActivity.change} {recentActivity.description}</span>
            </div>
          </div>
          
          <div className="flex gap-2">
            <Button size="sm" className="flex-1" onClick={(e) => {
              e.stopPropagation();
              navigate('/dashboard/user/wallet?action=topup');
            }}>
              <Plus className="w-3 h-3 mr-1" />
              Top Up
            </Button>
            <Button 
              size="sm" 
              variant="outline" 
              className="flex-1"
              onClick={(e) => {
                e.stopPropagation();
                navigate('/dashboard/user/wallet?action=withdraw');
              }}
            >
              Withdraw
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};