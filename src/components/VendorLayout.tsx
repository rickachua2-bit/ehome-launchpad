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

      {/* Main content area */}
      <div className="lg:pl-64 flex flex-col h-screen">
        {/* Mobile menu button - floating */}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setSidebarOpen(true)}
          className="lg:hidden fixed top-4 left-4 z-50 bg-card/80 backdrop-blur-sm shadow-md"
        >
          <Menu className="h-5 w-5" />
        </Button>

        {/* Compact Page Header */}
        <div className="bg-background border-b border-border/50 px-4 py-3 lg:px-6 flex-shrink-0">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
            <div className="min-w-0 flex-1">
              <h1 className="text-xl lg:text-2xl font-bold text-foreground truncate">
                {title}
              </h1>
              {description && (
                <p className="text-muted-foreground text-sm mt-0.5">
                  {description}
                </p>
              )}
            </div>
            
            {actions && (
              <div className="flex items-center gap-2 flex-shrink-0">
                {actions}
              </div>
            )}
          </div>
          
          {headerContent && (
            <div className="mt-3">
              {headerContent}
            </div>
          )}
        </div>

        {/* Page content - no top margin/padding */}
        <main className="flex-1 overflow-auto bg-gradient-to-br from-background via-background to-muted/10">
          <div className="container mx-auto max-w-7xl px-4 lg:px-6 py-4">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};