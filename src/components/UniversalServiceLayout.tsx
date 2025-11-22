import { ReactNode } from "react";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AgentSidebar } from "@/components/AgentSidebar";
import { DeveloperSidebar } from "@/components/DeveloperSidebar";
import { VendorSidebar } from "@/components/VendorSidebar";
import { LogisticsSidebar } from "@/components/LogisticsSidebar";
import { ModernSidebar } from "@/components/modern/ModernSidebar";
import { DashboardHeader } from "@/components/DashboardHeader";
import { useCustomAuth } from "@/hooks/useCustomAuth";
import { Loader2 } from "lucide-react";

interface UniversalServiceLayoutProps {
  children: ReactNode;
}

export const UniversalServiceLayout = ({ children }: UniversalServiceLayoutProps) => {
  const { user, loading } = useCustomAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  // Determine which sidebar to show based on user role
  const getSidebar = () => {
    if (!user) return <ModernSidebar />;

    switch (user.role) {
      case 'agent':
        return <AgentSidebar />;
      case 'developer':
        return <DeveloperSidebar />;
      case 'vendor':
        return <VendorSidebar />;
      case 'logistics_provider':
        return <LogisticsSidebar />;
      case 'end_user':
      case 'user':
      default:
        return <ModernSidebar />;
    }
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        {getSidebar()}
        <div className="flex-1 flex flex-col">
          <DashboardHeader />
          <main className="flex-1 p-6 overflow-auto">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};
