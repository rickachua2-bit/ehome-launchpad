import { useCustomAuth } from '@/hooks/useCustomAuth';
import { usePermissions } from '@/hooks/usePermissions';
import AdminDashboard from '@/pages/AdminDashboard';
import { FinanceAdminDashboard } from '@/components/FinanceAdminDashboard';
import { PropertyAdminDashboard } from '@/components/PropertyAdminDashboard';
import { SupportAdminDashboard } from '@/components/SupportAdminDashboard';
import { ContentAdminDashboard } from '@/components/ContentAdminDashboard';
import { Card, CardContent } from '@/components/ui/card';
import { ShieldAlert } from 'lucide-react';

export const RoleBasedDashboard = () => {
  const { user } = useCustomAuth();
  const { loading } = usePermissions();

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse">Loading dashboard...</div>
      </div>
    );
  }

  // Route to appropriate dashboard based on user role
  switch (user?.role) {
    case 'super_admin':
    case 'sub_admin':
      return <AdminDashboard />;
    
    case 'finance_admin':
      return <FinanceAdminDashboard />;
    
    case 'property_admin':
      return <PropertyAdminDashboard />;
    
    case 'support_admin':
      return <SupportAdminDashboard />;
    
    case 'content_admin':
      return <ContentAdminDashboard />;
    
    default:
      return (
        <div className="min-h-screen bg-background p-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-center text-muted-foreground">
                <ShieldAlert className="w-8 h-8 mr-3" />
                <div className="text-center">
                  <h3 className="text-lg font-semibold mb-2">Access Denied</h3>
                  <p>You do not have administrative permissions to access this dashboard.</p>
                  <p className="text-sm mt-2">Current role: {user?.role || 'None'}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      );
  }
};