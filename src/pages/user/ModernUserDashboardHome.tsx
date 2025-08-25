import { useState, useEffect } from "react";
import { motion, useInView } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useCustomAuth } from "@/hooks/useCustomAuth";
import { useNavigate } from "react-router-dom";
import { WalletWidget } from "@/components/modern/WalletWidget";
import { PropertiesWidget } from "@/components/modern/PropertiesWidget";
import { QuickPayWidget } from "@/components/modern/QuickPayWidget";
import { AnimatedCard } from "@/components/modern/AnimatedCard";
import { AnimatedButton } from "@/components/modern/AnimatedButton";
import { AnimatedProgress, AnimatedCountUp } from "@/components/modern/AnimatedProgress";
import { WalletSkeleton, QuickStatsSkeleton, ActivitySkeleton } from "@/components/modern/SkeletonLoader";
import { useUpcomingPayments } from "@/hooks/useUpcomingPayments";
import { useRecentActivity } from "@/hooks/useRecentActivity";
import { useQuickStats } from "@/hooks/useQuickStats";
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
import { useRef } from "react";

export default function ModernUserDashboardHome() {
  const { user } = useCustomAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const { payments: upcomingPayments, loading: paymentsLoading } = useUpcomingPayments();
  const { activities: recentActivity, loading: activityLoading } = useRecentActivity();
  const { stats, loading: statsLoading } = useQuickStats();
  const containerRef = useRef(null);
  const isInView = useInView(containerRef, { once: true });

  // Simulate loading state
  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 2000);
    return () => clearTimeout(timer);
  }, []);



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

  if (isLoading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <WalletSkeleton />
          <QuickStatsSkeleton />
        </div>
        <ActivitySkeleton />
        <ActivitySkeleton />
      </div>
    );
  }

  return (
    <motion.div 
      ref={containerRef}
      className="space-y-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      {/* Top Row - Wallet and Quick Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <WalletWidget />
        
        <AnimatedCard hover delay={0.2}>
          <CardContent className="p-6">
            <motion.div 
              className="flex items-center justify-between mb-6"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3, duration: 0.5 }}
            >
              <div>
                <h3 className="text-lg font-semibold">Quick Stats</h3>
                <p className="text-sm text-muted-foreground">Your activity overview</p>
              </div>
              <div className="flex items-center space-x-1 text-xs text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
                <motion.div 
                  className="w-2 h-2 bg-emerald-500 rounded-full"
                  animate={{ scale: [1, 1.1, 1], opacity: [1, 0.8, 1] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                />
                <span>Live</span>
              </div>
            </motion.div>
            
            {statsLoading ? (
              <div className="grid grid-cols-2 gap-4">
                {[...Array(4)].map((_, index) => (
                  <div key={index} className="animate-pulse">
                    <div className="h-20 bg-gray-200 rounded-xl"></div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4">
                {[
                  { value: stats.activeContracts, label: "Active Contracts", color: "from-emerald-50 to-emerald-100", textColor: "text-emerald-700" },
                  { value: stats.propertiesViewed, label: "Properties Viewed", color: "from-blue-50 to-blue-100", textColor: "text-blue-700" },
                  { value: stats.totalInvested, label: "Total Invested", color: "from-purple-50 to-purple-100", textColor: "text-purple-700", prefix: "₦" },
                  { value: stats.paymentRate, label: "Payment Rate", color: "from-orange-50 to-orange-100", textColor: "text-orange-700", suffix: "%" },
                ].map((stat, index) => (
                  <motion.div 
                    key={index}
                    className={`text-center p-4 bg-gradient-to-br ${stat.color} rounded-xl`}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.4 + index * 0.1, duration: 0.4, type: "spring", damping: 20, stiffness: 100 }}
                    whileHover={{ scale: 1.02 }}
                  >
                    <div className={`text-2xl font-bold ${stat.textColor}`}>
                      <AnimatedCountUp 
                        value={stat.value} 
                        prefix={stat.prefix}
                        suffix={stat.suffix}
                        delay={0.6 + index * 0.1}
                      />
                    </div>
                    <div className={`text-xs ${stat.textColor}`}>{stat.label}</div>
                  </motion.div>
                ))}
              </div>
            )}
          </CardContent>
        </AnimatedCard>
      </div>

      {/* Properties Widget */}
      <PropertiesWidget />

      {/* Upcoming Payments */}
      <AnimatedCard delay={0.4}>
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold">Upcoming Payments</h3>
              <p className="text-sm text-muted-foreground">Stay on top of your bills</p>
            </div>
            <AnimatedButton
              variant="ghost"
              size="sm"
              className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
              onClick={() => navigate('/dashboard/user/rentals')}
            >
              View All <ArrowRight className="h-4 w-4 ml-1" />
            </AnimatedButton>
          </div>

          <div className="space-y-4">
            {upcomingPayments.map((payment, index) => (
              <motion.div 
                key={index} 
                className="p-4 border rounded-xl hover:shadow-sm transition-all duration-200"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 + index * 0.1 }}
                whileHover={{ scale: 1.02 }}
              >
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
                
                <AnimatedProgress
                  value={payment.progress}
                  max={100}
                  showLabel
                  color={payment.status === 'due_soon' ? 'warning' : 'primary'}
                  delay={0.7 + index * 0.1}
                />
              </motion.div>
            ))}
          </div>
        </CardContent>
      </AnimatedCard>

      {/* Quick Pay and Services Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <QuickPayWidget />
        
        <AnimatedCard delay={0.6}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold">Services Status</h3>
                <p className="text-sm text-muted-foreground">Your active services</p>
              </div>
            </div>

            <div className="space-y-3">
              {serviceWidgets.map((service, index) => (
                <motion.div
                  key={index}
                  className="flex items-center justify-between p-3 border rounded-lg hover:shadow-sm transition-all duration-200 cursor-pointer hover:border-emerald-200"
                  onClick={service.action}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.7 + index * 0.1 }}
                  whileHover={{ scale: 1.01, x: 2 }}
                  whileTap={{ scale: 0.99 }}
                >
                  <div className="flex items-center space-x-3">
                    <motion.div 
                      className={`p-2 rounded-lg ${service.bgColor}`}
                      whileHover={{ rotate: 5, scale: 1.05 }}
                    >
                      <service.icon className={`h-4 w-4 ${service.color}`} />
                    </motion.div>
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
                </motion.div>
              ))}
            </div>
          </CardContent>
        </AnimatedCard>
      </div>

      {/* Recent Activity */}
      <AnimatedCard delay={0.8}>
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold">Recent Activity</h3>
              <p className="text-sm text-muted-foreground">Your latest transactions</p>
            </div>
            <AnimatedButton
              variant="ghost"
              size="sm"
              className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
              onClick={() => navigate('/dashboard/user/wallet')}
            >
              View All <ArrowRight className="h-4 w-4 ml-1" />
            </AnimatedButton>
          </div>

          <div className="space-y-3">
            {activityLoading ? (
              <ActivitySkeleton />
            ) : recentActivity.length > 0 ? (
              recentActivity.map((activity, index) => (
                <motion.div
                  key={activity.id}
                  className="flex items-center space-x-3 p-3 border rounded-lg hover:shadow-sm transition-all duration-200"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.9 + index * 0.1 }}
                  whileHover={{ scale: 1.01, x: 2 }}
                >
                  <motion.div 
                    className={`p-2 rounded-lg ${
                      activity.status === 'success' ? 'bg-emerald-50 text-emerald-600' :
                      activity.status === 'pending' ? 'bg-yellow-50 text-yellow-600' :
                      'bg-red-50 text-red-600'
                    }`}
                    whileHover={{ rotate: 5, scale: 1.05 }}
                  >
                    <activity.icon className="w-4 h-4" />
                  </motion.div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="font-medium text-sm truncate">{activity.title}</p>
                      {activity.amount && (
                        <span className="text-sm font-semibold text-foreground">
                          {activity.amount}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="text-xs text-muted-foreground truncate">
                        {activity.description}
                      </p>
                      <span className="text-xs text-muted-foreground whitespace-nowrap ml-2">
                        {activity.time}
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Clock className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No recent activity</p>
                <p className="text-xs">Your activity will appear here</p>
              </div>
            )}
          </div>
        </CardContent>
      </AnimatedCard>
    </motion.div>
  );
}