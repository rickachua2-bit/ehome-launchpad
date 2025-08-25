import { useCustomAuth } from '@/hooks/useCustomAuth';
import Dashboard from '@/pages/Dashboard';
import UserDashboard from '@/pages/user/UserDashboard';
import AgentDashboard from '@/pages/AgentDashboard';
import AdminDashboard from '@/pages/AdminDashboard';
import LogisticsDashboard from '@/pages/LogisticsDashboard';
import VendorDashboard from '@/pages/VendorDashboard';
import { Loader2 } from 'lucide-react';

export const SuperDashboard = () => {
  const { user, loading } = useCustomAuth();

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

  // Route to role-specific dashboard with redirects
  const getDashboardComponent = () => {
    if (!user) return <Dashboard />;

    switch (user.role) {
      case 'user':
      case 'end_user':
        window.location.href = '/dashboard/user';
        return null;
      case 'agent':
        window.location.href = '/dashboard/agent';
        return null;
      case 'developer':
        window.location.href = '/dashboard/developer';
        return null;
      case 'vendor':
        return <VendorDashboard />;
      case 'logistics':
        return <LogisticsDashboard />;
      case 'super_admin':
      case 'admin':
        window.location.href = '/admin';
        return null;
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