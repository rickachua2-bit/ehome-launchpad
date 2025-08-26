import { ReactNode, useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useCustomAuth } from '@/hooks/useCustomAuth';
import { Loader2 } from 'lucide-react';

interface CustomProtectedRouteProps {
  children: ReactNode;
  allowedRoles?: string[];
}

const CustomProtectedRoute = ({ children, allowedRoles = [] }: CustomProtectedRouteProps) => {
  const location = useLocation();
  
  // Use try-catch to handle auth context issues gracefully
  let user, loading;
  try {
    const authContext = useCustomAuth();
    user = authContext.user;
    loading = authContext.loading;
  } catch (error) {
    console.error('Auth context error:', error);
    // If auth context is not available, redirect to auth page
    return <Navigate to="/auth" state={{ from: location }} replace />;
  }

  useEffect(() => {
    // Clean up expired sessions and OTP codes periodically
    const cleanup = async () => {
      // This will be handled by the backend cleanup functions
    };
    
    const interval = setInterval(cleanup, 5 * 60 * 1000); // Every 5 minutes
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" state={{ from: location }} replace />;
  }

  if (!user.is_verified) {
    return <Navigate to="/auth" state={{ from: location, needsVerification: true }} replace />;
  }

  if (!user.is_active) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-destructive mb-4">Account Deactivated</h1>
          <p className="text-muted-foreground">Your account has been deactivated. Please contact support.</p>
        </div>
      </div>
    );
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-destructive mb-4">Access Denied</h1>
          <p className="text-muted-foreground">You don't have permission to access this page.</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

export default CustomProtectedRoute;