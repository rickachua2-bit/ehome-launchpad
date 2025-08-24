import { useAuthWithOTP } from '@/hooks/useAuthWithOTP';
import { Dashboard } from '@/pages/Dashboard';
import BuyerDashboard from '@/pages/BuyerDashboard';
import AgentDashboard from '@/pages/AgentDashboard';
import AdminDashboard from '@/pages/AdminDashboard';
import LogisticsDashboard from '@/pages/LogisticsDashboard';
import VendorDashboard from '@/pages/VendorDashboard';
import { Loader2 } from 'lucide-react';

export const SuperDashboard = () => {
  const { profile, loading } = useAuthWithOTP();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  // Route to role-specific dashboard
  const getDashboardComponent = () => {
    if (!profile) return <Dashboard />;

    switch (profile.primary_role) {
      case 'end_user':
        return <BuyerDashboard />;
      case 'agent':
        return <AgentDashboard />;
      case 'vendor':
        return <VendorDashboard />;
      case 'logistics_provider':
        return <LogisticsDashboard />;
      case 'super_admin':
      case 'admin':
        return <AdminDashboard />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {getDashboardComponent()}
    </div>
  );
};

export default SuperDashboard;