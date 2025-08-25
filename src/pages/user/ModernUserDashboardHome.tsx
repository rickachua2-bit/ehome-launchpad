import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useCustomAuth } from "@/hooks/useCustomAuth";
import { useNavigate } from "react-router-dom";
import { WalletWidget } from "@/components/modern/WalletWidget";
import { PropertiesWidget } from "@/components/modern/PropertiesWidget";
import { QuickPayWidget } from "@/components/modern/QuickPayWidget";
import { 
  Calendar, 
  Clock, 
  CheckCircle, 
  TrendingUp, 
  Shield, 
  Scale,
  Truck,
  ShoppingCart,
  AlertCircle,
  ArrowRight,
  Bell
} from "lucide-react";

export default function ModernUserDashboardHome() {
  const { user } = useCustomAuth();
  const navigate = useNavigate();
  const [recentActivity] = useState([
    {
      type: "payment",
      title: "Rent Payment",
      description: "Monthly rent for Victoria Island apartment",
      amount: "₦2,500,000",
      time: "2 hours ago",
      status: "success",
      icon: CheckCircle,
    },
    {
      type: "booking",
      title: "Inspection Booked",
      description: "Property viewing scheduled",
      time: "1 day ago",
      status: "pending",
      icon: Calendar,
    },
    {
      type: "purchase",
      title: "Marketplace Order",
      description: "Furniture set delivered",
      amount: "₦450,000",
      time: "3 days ago",
      status: "success",
      icon: ShoppingCart,
    },
  ]);

  const [upcomingPayments] = useState([
    {
      title: "Rent Payment Due",
      property: "3BR Apartment - Victoria Island",
      amount: "₦2,500,000",
      dueDate: "March 15, 2024",
      status: "due_soon",
      progress: 85,
    },
    {
      title: "Utility Bill",
      property: "Electricity - PHCN",
      amount: "₦45,000",
      dueDate: "March 20, 2024",
      status: "upcoming",
      progress: 60,
    },
  ]);

  const serviceWidgets = [
    {
      title: "Insurance Coverage",
      description: "Property protection active",
      icon: Shield,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
      action: () => navigate('/dashboard/user/insurance'),
      status: "Active",
      statusColor: "bg-green-100 text-green-700",
    },
    {
      title: "Legal Services",
      description: "Document verification pending",
      icon: Scale,
      color: "text-purple-600",
      bgColor: "bg-purple-50",
      action: () => navigate('/dashboard/user/legal'),
      status: "Pending",
      statusColor: "bg-yellow-100 text-yellow-700",
    },
    {
      title: "Logistics",
      description: "Moving service available",
      icon: Truck,
      color: "text-orange-600",
      bgColor: "bg-orange-50",
      action: () => navigate('/dashboard/user/logistics'),
      status: "Available",
      statusColor: "bg-emerald-100 text-emerald-700",
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Row - Wallet and Properties */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <WalletWidget />
        <Card className="hover:shadow-lg transition-all duration-300">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-semibold">Quick Stats</h3>
                <p className="text-sm text-muted-foreground">Your activity overview</p>
              </div>
              <div className="flex items-center space-x-1 text-xs text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
                <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                <span>Live</span>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-4 bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-xl">
                <div className="text-2xl font-bold text-emerald-700">3</div>
                <div className="text-xs text-emerald-600">Active Contracts</div>
              </div>
              <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl">
                <div className="text-2xl font-bold text-blue-700">12</div>
                <div className="text-xs text-blue-600">Properties Viewed</div>
              </div>
              <div className="text-center p-4 bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl">
                <div className="text-2xl font-bold text-purple-700">₦5.2M</div>
                <div className="text-xs text-purple-600">Total Invested</div>
              </div>
              <div className="text-center p-4 bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl">
                <div className="text-2xl font-bold text-orange-700">94%</div>
                <div className="text-xs text-orange-600">Payment Rate</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Properties Widget */}
      <PropertiesWidget />

      {/* Middle Row - Upcoming Payments */}
      <Card className="hover:shadow-lg transition-all duration-300">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold">Upcoming Payments</h3>
              <p className="text-sm text-muted-foreground">Stay on top of your bills</p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
              onClick={() => navigate('/dashboard/user/rentals')}
            >
              View All <ArrowRight className="h-4 w-4 ml-1" />
            </Button>
          </div>

          <div className="space-y-4">
            {upcomingPayments.map((payment, index) => (
              <div key={index} className="p-4 border rounded-xl hover:shadow-sm transition-all duration-200">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h4 className="font-medium">{payment.title}</h4>
                    <p className="text-sm text-muted-foreground">{payment.property}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">{payment.amount}</p>
                    <p className="text-xs text-muted-foreground">Due {payment.dueDate}</p>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">Payment Progress</span>
                    <span className="font-medium">{payment.progress}%</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full transition-all duration-500 ${
                        payment.status === 'due_soon' ? 'bg-orange-500' : 'bg-emerald-500'
                      }`}
                      style={{ width: `${payment.progress}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Quick Pay and Services Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <QuickPayWidget />
        
        {/* Service Status Cards */}
        <Card className="hover:shadow-lg transition-all duration-300">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold">Services Status</h3>
                <p className="text-sm text-muted-foreground">Your active services</p>
              </div>
            </div>

            <div className="space-y-3">
              {serviceWidgets.map((service, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 border rounded-lg hover:shadow-sm transition-all duration-200 cursor-pointer hover:border-emerald-200"
                  onClick={service.action}
                >
                  <div className="flex items-center space-x-3">
                    <div className={`p-2 rounded-lg ${service.bgColor}`}>
                      <service.icon className={`h-4 w-4 ${service.color}`} />
                    </div>
                    <div>
                      <p className="font-medium text-sm">{service.title}</p>
                      <p className="text-xs text-muted-foreground">{service.description}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge variant="secondary" className={`text-xs ${service.statusColor}`}>
                      {service.status}
                    </Badge>
                    <ArrowRight className="h-4 w-4 text-muted-foreground" />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card className="hover:shadow-lg transition-all duration-300">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold">Recent Activity</h3>
              <p className="text-sm text-muted-foreground">Your latest transactions</p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
              onClick={() => navigate('/dashboard/user/wallet')}
            >
              View All <ArrowRight className="h-4 w-4 ml-1" />
            </Button>
          </div>

          <div className="space-y-3">
            {recentActivity.map((activity, index) => (
              <div key={index} className="flex items-center space-x-4 p-3 hover:bg-muted/30 rounded-lg transition-colors duration-200">
                <div className={`p-2 rounded-full ${
                  activity.status === 'success' ? 'bg-green-100' : 'bg-orange-100'
                }`}>
                  <activity.icon className={`h-4 w-4 ${
                    activity.status === 'success' ? 'text-green-600' : 'text-orange-600'
                  }`} />
                </div>
                
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-sm">{activity.title}</p>
                      <p className="text-xs text-muted-foreground">{activity.description}</p>
                    </div>
                    <div className="text-right">
                      {activity.amount && <p className="font-medium text-sm">{activity.amount}</p>}
                      <p className="text-xs text-muted-foreground">{activity.time}</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}