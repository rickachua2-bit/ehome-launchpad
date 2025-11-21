import { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { useAuthWithOTP } from "@/hooks/useAuthWithOTP";

interface AdminProtectedRouteProps {
  children: ReactNode;
  allowedRoles?: string[];
}

export const AdminProtectedRoute = ({
  children,
  allowedRoles = ["super_admin"],
}: AdminProtectedRouteProps) => {
  const location = useLocation();
  const { user, userRole, loading } = useAuthWithOTP();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Checking admin access...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <Navigate
        to="/super-admin-login"
        state={{ from: location }}
        replace
      />
    );
  }

  if (!userRole || (allowedRoles.length > 0 && !allowedRoles.includes(userRole))) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-destructive mb-4">
            Access Denied
          </h1>
          <p className="text-muted-foreground">
            You do not have sufficient permissions to access the Super Admin dashboard.
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
