import { NavLink, useNavigate } from 'react-router-dom';
import { 
  Home, 
  Package, 
  ShoppingCart, 
  Wallet, 
  Star, 
  Users, 
  Megaphone, 
  Target,
  AlertTriangle, 
  BarChart, 
  User,
  LogOut,
  X,
  Scale,
  Truck,
  Zap,
  Shield
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface VendorSidebarProps {
  onClose?: () => void;
}

const navigationItems = [
  { name: 'Dashboard', href: '/dashboard/vendor', icon: Home },
  { name: 'Products', href: '/dashboard/vendor/products', icon: Package },
  { name: 'Orders', href: '/dashboard/vendor/orders', icon: ShoppingCart },
  { name: 'Wallet', href: '/dashboard/vendor/wallet', icon: Wallet },
  { name: 'Reviews', href: '/dashboard/vendor/reviews', icon: Star },
  { name: 'Customers', href: '/dashboard/vendor/customers', icon: Users },
  { name: 'Marketing', href: '/dashboard/vendor/marketing', icon: Megaphone },
  { name: 'Campaigns', href: '/dashboard/vendor/campaigns', icon: Target },
  { name: 'Disputes', href: '/dashboard/vendor/disputes', icon: AlertTriangle },
  { name: 'Analytics', href: '/dashboard/vendor/analytics', icon: BarChart },
  { name: 'Profile', href: '/dashboard/vendor/profile', icon: User },
];

const platformServicesItems = [
  { name: 'Marketplace', href: '/services/marketplace', icon: Package },
  { name: 'Legal Services', href: '/services/legal', icon: Scale },
  { name: 'Logistics', href: '/services/logistics', icon: Truck },
  { name: 'Utilities', href: '/services/utilities', icon: Zap },
  { name: 'Insurance', href: '/services/insurance', icon: Shield },
];

export const VendorSidebar = ({ onClose }: VendorSidebarProps) => {
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleLogout = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      
      toast({
        title: "Logged out successfully",
        description: "You have been logged out of your account."
      });
      
      navigate('/');
    } catch (error: any) {
      toast({
        title: "Error logging out",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  return (
    <div className="flex flex-col h-full bg-card">
      {/* Header - Nigerian Brand Focus */}
      <div className="flex items-center justify-between p-6 border-b flex-shrink-0">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-sm">
            <Home className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-foreground">eHomes</h2>
            <p className="text-xs text-emerald-600 font-medium">Vendor Marketplace</p>
          </div>
        </div>
        {onClose && (
          <Button variant="ghost" size="sm" onClick={onClose} className="lg:hidden">
            <X className="h-5 w-5" />
          </Button>
        )}
      </div>

      {/* Navigation - Scrollable Section */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden">
        <nav className="px-4 py-6 space-y-1">
          <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-4 mb-2">
            Vendor Tools
          </div>
          {navigationItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.href}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200 ${
                  isActive
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                }`
              }
            >
              <item.icon className="mr-3 h-5 w-5 flex-shrink-0" />
              <span className="truncate">{item.name}</span>
            </NavLink>
          ))}

          <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-4 mt-6 mb-2">
            Platform Services
          </div>
          {platformServicesItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.href}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200 ${
                  isActive
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                }`
              }
            >
              <item.icon className="mr-3 h-5 w-5 flex-shrink-0" />
              <span className="truncate">{item.name}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Footer - Fixed at bottom */}
      <div className="p-4 border-t flex-shrink-0">
        <Button
          variant="ghost"
          onClick={handleLogout}
          className="w-full justify-start text-destructive hover:bg-destructive/10 hover:text-destructive rounded-xl"
        >
          <LogOut className="mr-3 h-5 w-5 flex-shrink-0" />
          <span className="truncate">Logout</span>
        </Button>
      </div>
    </div>
  );
};