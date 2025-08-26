import { ReactNode } from 'react';
import { VendorSidebar } from './VendorSidebar';
import { Button } from '@/components/ui/button';
import { Menu } from 'lucide-react';
import { useState } from 'react';

interface VendorLayoutProps {
  children: ReactNode;
  title: string;
  description?: string;
  actions?: ReactNode;
  headerContent?: ReactNode;
}

export const VendorLayout = ({ 
  children, 
  title, 
  description, 
  actions,
  headerContent 
}: VendorLayoutProps) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-card shadow-lg transform transition-transform duration-300 ease-in-out border-r
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 lg:static lg:inset-0
      `}>
        <VendorSidebar onClose={() => setSidebarOpen(false)} />
      </div>

      {/* Main content */}
      <div className="lg:pl-64 min-h-screen flex flex-col">
        {/* Mobile header */}
        <div className="lg:hidden bg-card shadow-sm border-b px-4 py-3 flex items-center justify-between sticky top-0 z-40">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden"
          >
            <Menu className="h-6 w-6" />
          </Button>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-primary rounded-md flex items-center justify-center">
              <span className="text-xs font-bold text-primary-foreground">eH</span>
            </div>
            <h1 className="text-lg font-semibold text-foreground">eHomes Vendor</h1>
          </div>
        </div>

        {/* Page Header */}
        <div className="bg-background border-b border-border/50 px-4 py-4 lg:px-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="min-w-0 flex-1">
              <h1 className="text-2xl lg:text-3xl font-bold text-foreground truncate">
                {title}
              </h1>
              {description && (
                <p className="text-muted-foreground mt-1">
                  {description}
                </p>
              )}
            </div>
            
            {actions && (
              <div className="flex items-center gap-3 flex-shrink-0">
                {actions}
              </div>
            )}
          </div>
          
          {headerContent && (
            <div className="mt-4">
              {headerContent}
            </div>
          )}
        </div>

        {/* Page content */}
        <main className="flex-1 bg-gradient-to-br from-background via-background to-muted/10">
          <div className="content-wrapper" style={{
            marginTop: 0,
            paddingTop: '16px',
            minHeight: 'calc(100vh - 140px)' // Adjust for header
          }}>
            <div className="container mx-auto max-w-7xl px-4 lg:px-6">
              {children}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};