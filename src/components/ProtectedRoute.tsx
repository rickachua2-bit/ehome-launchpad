import { Navigate } from 'react-router-dom';
import { useAuthWithOTP } from '@/hooks/useAuthWithOTP';
import { Skeleton } from '@/components/ui/skeleton';
import { RoleBasedDashboard } from '@/components/RoleBasedDashboard';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: string[];
  requiresVerification?: boolean;
}

const ProtectedRoute = ({ children, allowedRoles = [], requiresVerification = false }: ProtectedRouteProps) => {
  const { user, userRole, profile, loading } = useAuthWithOTP();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="space-y-4 w-full max-w-md">
          <Skeleton className="h-8 w-full" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-8 w-3/4" />
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Skeleton className="h-8 w-8 rounded-full mx-auto mb-4" />
          <p className="text-muted-foreground">Setting up your profile...</p>
        </div>
      </div>
    );
  }

  if (!profile.is_active) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <h2 className="text-2xl font-bold text-destructive mb-4">Account Suspended</h2>
          <p className="text-muted-foreground">
            Your account has been suspended. Please contact support for assistance.
          </p>
        </div>
      </div>
    );
  }

  if (requiresVerification && !profile.is_verified) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <h2 className="text-2xl font-bold text-warning mb-4">Account Verification Required</h2>
          <p className="text-muted-foreground">
            Your account requires verification before you can access this feature. 
            Please wait for admin approval or contact support.
          </p>
        </div>
      </div>
    );
  }

  // Check role authorization
  if (allowedRoles.length > 0 && userRole && !allowedRoles.includes(userRole)) {
    // Redirect based on user's role
    switch (userRole) {
        case 'super_admin':
        case 'sub_admin':
        case 'finance_admin':
        case 'property_admin':
        case 'support_admin':
        case 'content_admin':
          return <RoleBasedDashboard />;
      case 'agent':
        return <Navigate to="/dashboard/agent" replace />;
      case 'developer':
        return <Navigate to="/dashboard/developer" replace />;
      case 'vendor':
        return <Navigate to="/dashboard/vendor" replace />;
      case 'logistics_provider':
        return <Navigate to="/dashboard/logistics" replace />;
      default:
        return <Navigate to="/dashboard" replace />;
    }
  }

  return <>{children}</>;
};

export default ProtectedRoute;