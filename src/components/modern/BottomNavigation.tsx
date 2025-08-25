import { useLocation, useNavigate } from "react-router-dom";
import { Home, Building2, ShoppingCart, Wallet, User } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const bottomNavItems = [
  { 
    icon: Home, 
    label: "Home", 
    path: "/dashboard/user",
    activeColor: "text-emerald-600"
  },
  { 
    icon: Building2, 
    label: "Properties", 
    path: "/dashboard/user/properties",
    activeColor: "text-emerald-600"
  },
  { 
    icon: ShoppingCart, 
    label: "Shop", 
    path: "/dashboard/user/marketplace",
    activeColor: "text-emerald-600"
  },
  { 
    icon: Wallet, 
    label: "Wallet", 
    path: "/dashboard/user/wallet",
    activeColor: "text-emerald-600"
  },
  { 
    icon: User, 
    label: "Profile", 
    path: "/dashboard/user/profile",
    activeColor: "text-emerald-600"
  },
];

export const BottomNavigation = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 border-t border-border/50">
      <div className="flex items-center justify-around h-16 px-2">
        {bottomNavItems.map((item) => {
          const active = isActive(item.path);
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`
                flex flex-col items-center justify-center space-y-1 p-2 rounded-lg transition-all duration-200
                ${active 
                  ? 'bg-emerald-50 scale-105' 
                  : 'hover:bg-muted/50 active:scale-95'
                }
              `}
            >
              <div className="relative">
                <item.icon 
                  className={`h-5 w-5 transition-colors duration-200 ${
                    active ? item.activeColor : 'text-muted-foreground'
                  }`} 
                />
                {(item.path === "/dashboard/user/wallet" || item.path === "/dashboard/user/profile") && (
                  <div className="absolute -top-1 -right-1 w-2 h-2 bg-emerald-500 rounded-full"></div>
                )}
              </div>
              <span className={`
                text-xs font-medium transition-colors duration-200
                ${active ? 'text-emerald-600' : 'text-muted-foreground'}
              `}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};