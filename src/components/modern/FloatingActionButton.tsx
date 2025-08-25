import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Home, CreditCard, Zap, ShoppingCart, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useIsMobile } from "@/hooks/use-mobile";

const quickActions = [
  {
    icon: Home,
    label: "Book Inspection",
    action: "/dashboard/user/properties",
    color: "bg-blue-500 hover:bg-blue-600",
  },
  {
    icon: CreditCard,
    label: "Pay Rent",
    action: "/dashboard/user/rentals",
    color: "bg-purple-500 hover:bg-purple-600",
  },
  {
    icon: Zap,
    label: "Buy Airtime",
    action: "/dashboard/user/utilities",
    color: "bg-orange-500 hover:bg-orange-600",
  },
  {
    icon: ShoppingCart,
    label: "Shop Product",
    action: "/dashboard/user/marketplace",
    color: "bg-pink-500 hover:bg-pink-600",
  },
];

export const FloatingActionButton = () => {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const isMobile = useIsMobile();

  const handleActionClick = (path: string) => {
    navigate(path);
    setIsOpen(false);
  };

  return (
    <div className={`fixed ${isMobile ? 'bottom-20 right-4' : 'bottom-6 right-6'} z-50`}>
      {/* Quick Action Buttons */}
      {isOpen && (
        <div className="absolute bottom-16 right-0 space-y-3 animate-scale-in">
          {quickActions.map((action, index) => (
            <div
              key={index}
              className="flex items-center space-x-3 animate-fade-in"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <div className="bg-background/95 backdrop-blur rounded-full px-3 py-2 shadow-lg border">
                <span className="text-sm font-medium whitespace-nowrap">
                  {action.label}
                </span>
              </div>
              <Button
                size="icon"
                className={`h-12 w-12 rounded-full shadow-lg ${action.color} text-white hover:scale-110 transition-all duration-200`}
                onClick={() => handleActionClick(action.action)}
              >
                <action.icon className="h-5 w-5" />
              </Button>
            </div>
          ))}
        </div>
      )}

      {/* Main FAB */}
      <Button
        size="icon"
        className={`
          h-14 w-14 rounded-full shadow-xl transition-all duration-300
          ${isOpen 
            ? 'bg-red-500 hover:bg-red-600 rotate-45' 
            : 'bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 hover:scale-110'
          }
          text-white
        `}
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? (
          <X className="h-6 w-6" />
        ) : (
          <Plus className="h-6 w-6" />
        )}
      </Button>
    </div>
  );
};