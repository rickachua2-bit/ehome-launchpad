import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { VendorSidebar } from './VendorSidebar';
import { Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const VendorDashboardLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen bg-background overflow-hidden">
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
        lg:translate-x-0 lg:static lg:inset-0 lg:flex-shrink-0
      `}>
        <VendorSidebar onClose={() => setSidebarOpen(false)} />
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile header */}
        <div className="lg:hidden bg-card shadow-sm border-b px-4 py-3 flex items-center justify-between flex-shrink-0">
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

        {/* Page content */}
        <main className="flex-1 overflow-auto p-0 m-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
};