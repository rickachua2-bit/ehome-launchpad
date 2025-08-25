import { NavLink, useNavigate } from 'react-router-dom';
import { 
  Home, 
  Package, 
  ShoppingCart, 
  Wallet, 
  Star, 
  Users, 
  Megaphone, 
  AlertTriangle, 
  BarChart, 
  User,
  LogOut,
  X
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
  { name: 'Disputes', href: '/dashboard/vendor/disputes', icon: AlertTriangle },
  { name: 'Analytics', href: '/dashboard/vendor/analytics', icon: BarChart },
  { name: 'Profile', href: '/dashboard/vendor/profile', icon: User },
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
      
      navigate('/auth');
    } catch (error: any) {
      toast({
        title: "Error logging out",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Header */}
      <div className="flex items-center justify-between p-6 border-b">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-gradient-to-r from-primary to-secondary rounded-lg flex items-center justify-center">
            <Home className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900">eHomes</h2>
            <p className="text-xs text-gray-500">Vendor Dashboard</p>
          </div>
        </div>
        {onClose && (
          <Button variant="ghost" size="sm" onClick={onClose} className="lg:hidden">
            <X className="h-5 w-5" />
          </Button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 space-y-2">
        {navigationItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.href}
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
                isActive
                  ? 'bg-primary text-primary-foreground'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              }`
            }
          >
            <item.icon className="mr-3 h-5 w-5" />
            {item.name}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t">
        <Button
          variant="ghost"
          onClick={handleLogout}
          className="w-full justify-start text-red-600 hover:bg-red-50 hover:text-red-700"
        >
          <LogOut className="mr-3 h-5 w-5" />
          Logout
        </Button>
      </div>
    </div>
  );
};