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
    <div className="vendor-layout">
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

      {/* Main content area - starts at top */}
      <div className="vendor-content lg:pl-64">
        {/* Mobile menu button - floating */}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setSidebarOpen(true)}
          className="lg:hidden fixed top-2 left-2 z-50 bg-card/90 backdrop-blur-sm shadow-md"
        >
          <Menu className="h-4 w-4" />
        </Button>

        {/* Page Header - immediately at top */}
        <header className="bg-background border-b border-border/50 px-4 py-2 lg:px-6 lg:py-3">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2">
            <div className="min-w-0 flex-1">
              <h1 className="text-lg lg:text-xl font-bold text-foreground truncate">
                {title}
              </h1>
              {description && (
                <p className="text-muted-foreground text-xs lg:text-sm">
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
            <div className="mt-2">
              {headerContent}
            </div>
          )}
        </header>

        {/* Content Area - starts immediately */}
        <main className="bg-gradient-to-br from-background via-background to-muted/10 min-h-0 flex-1 overflow-auto">
          <div className="px-4 lg:px-6 py-3">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};