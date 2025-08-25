import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useCustomAuth } from '@/hooks/useCustomAuth';
import { Card, CardContent } from '@/components/ui/card';
import { ShieldAlert } from 'lucide-react';

interface RoleAccessGuardProps {
  children: React.ReactNode;
  allowedRoles: string[];
  fallbackPath?: string;
}

export const RoleAccessGuard = ({ children, allowedRoles, fallbackPath }: RoleAccessGuardProps) => {
  const { user, loading } = useCustomAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!loading && user) {
      if (!allowedRoles.includes(user.role)) {
        // Redirect to appropriate dashboard based on user role
        let redirectPath = fallbackPath || '/';
        
        switch (user.role) {
          case 'agent':
            redirectPath = '/dashboard/agent';
            break;
          case 'developer':
            redirectPath = '/dashboard/developer';
            break;
          case 'end_user':
          case 'user':
            redirectPath = '/dashboard/user';
            break;
          case 'super_admin':
          case 'admin':
            redirectPath = '/admin';
            break;
          default:
            redirectPath = '/';
        }
        
        navigate(redirectPath, { replace: true });
      }
    }
  }, [user, loading, allowedRoles, navigate, fallbackPath]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse">Loading...</div>
      </div>
    );
  }

  if (!user) {
    navigate('/auth', { replace: true });
    return null;
  }

  if (!allowedRoles.includes(user.role)) {
    return (
      <div className="min-h-screen bg-background p-6 flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="p-6">
            <div className="flex items-center justify-center text-muted-foreground">
              <ShieldAlert className="w-8 h-8 mr-3" />
              <div className="text-center">
                <h3 className="text-lg font-semibold mb-2">Access Denied</h3>
                <p>You don't have permission to access this section.</p>
                <p className="text-sm mt-2">Current role: {user.role}</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Redirecting to your dashboard...
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return <>{children}</>;
};