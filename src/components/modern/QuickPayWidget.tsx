import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { Smartphone, Wifi, Zap, Trophy, ChevronRight } from "lucide-react";

const quickPayOptions = [
  {
    icon: Smartphone,
    label: "Airtime",
    description: "Top up mobile",
    color: "bg-blue-500",
    path: "/dashboard/user/utilities?tab=airtime",
  },
  {
    icon: Wifi,
    label: "Data",
    description: "Internet bundles",
    color: "bg-purple-500",
    path: "/dashboard/user/utilities?tab=data",
  },
  {
    icon: Zap,
    label: "Electricity",
    description: "Pay bills",
    color: "bg-yellow-500",
    path: "/dashboard/user/utilities?tab=electricity",
  },
  {
    icon: Trophy,
    label: "Betting",
    description: "Fund wallet",
    color: "bg-green-500",
    path: "/dashboard/user/utilities?tab=betting",
  },
];

export const QuickPayWidget = () => {
  const navigate = useNavigate();

  return (
    <Card className="hover:shadow-lg transition-all duration-300">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold">Quick Pay</h3>
            <p className="text-sm text-muted-foreground">Utilities & services</p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
            onClick={() => navigate('/dashboard/user/utilities')}
          >
            View All
            <ChevronRight className="h-4 w-4 ml-1" />
          </Button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {quickPayOptions.map((option) => (
            <Button
              key={option.label}
              variant="outline"
              className="h-24 flex flex-col items-center justify-center space-y-2 hover:shadow-md transition-all duration-200 hover:scale-105 border-border/50 hover:border-emerald-200 hover:bg-emerald-50/50"
              onClick={() => navigate(option.path)}
            >
              <div className={`p-2 rounded-full ${option.color} text-white`}>
                <option.icon className="h-4 w-4" />
              </div>
              <div className="text-center">
                <p className="text-sm font-medium">{option.label}</p>
                <p className="text-xs text-muted-foreground">{option.description}</p>
              </div>
            </Button>
          ))}
        </div>

        {/* Recent Transaction */}
        <div className="mt-4 p-3 bg-muted/30 rounded-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-1.5 bg-emerald-100 rounded-full">
                <Smartphone className="h-4 w-4 text-emerald-600" />
              </div>
              <div>
                <p className="text-sm font-medium">MTN Airtime</p>
                <p className="text-xs text-muted-foreground">2 hours ago</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm font-medium">₦1,000</p>
              <p className="text-xs text-emerald-600">Successful</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};