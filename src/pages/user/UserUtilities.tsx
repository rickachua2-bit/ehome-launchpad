import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { UtilityPaymentHub } from "@/components/UtilityPaymentHub";
import { AutoDebitSetupModal } from "@/components/AutoDebitSetupModal";
import { ExamPinHistory } from "@/components/ExamPinHistory";
import { Zap, Droplets, Wifi, Trash2, Calendar, DollarSign, Clock, Phone, Tv, TrendingUp, GraduationCap, AlertCircle, Gamepad2 } from "lucide-react";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useCustomAuth } from "@/hooks/useCustomAuth";
import { useToast } from "@/hooks/use-toast";

const UserUtilities = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [activeTab, setActiveTab] = useState("overview");
  const [recentTransactions, setRecentTransactions] = useState<any[]>([]);
  const [totalSpent, setTotalSpent] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>("");
  const [showAutoDebitModal, setShowAutoDebitModal] = useState(false);
  const navigate = useNavigate();
  const { user } = useCustomAuth();
  const { toast } = useToast();

  // Utility categories with real services
  const utilityCategories = [
    {
      id: 'airtime',
      name: 'Airtime Top-up',
      description: 'MTN, Airtel, Glo, 9mobile',
      icon: Phone,
      color: 'text-green-500',
      bgColor: 'bg-green-100'
    },
    {
      id: 'data',
      name: 'Data Bundles',
      description: 'Internet data packages',
      icon: Wifi,
      color: 'text-blue-500',
      bgColor: 'bg-blue-100'
    },
    {
      id: 'electricity',
      name: 'Electricity Bills',
      description: 'IKEDC, EKEDC, AEDC, PHED',
      icon: Zap,
      color: 'text-yellow-500',
      bgColor: 'bg-yellow-100'
    },
    {
      id: 'cable_tv',
      name: 'Cable TV',
      description: 'DSTV, GOTV, Startimes',
      icon: Tv,
      color: 'text-purple-500',
      bgColor: 'bg-purple-100'
    },
    {
      id: 'internet',
      name: 'Internet Bills',
      description: 'Smile, Spectranet',
      icon: Wifi,
      color: 'text-indigo-500',
      bgColor: 'bg-indigo-100'
    },
    {
      id: 'education',
      name: 'Exam Pins',
      description: 'WAEC, NECO, JAMB',
      icon: GraduationCap,
      color: 'text-emerald-500',
      bgColor: 'bg-emerald-100'
    },
    {
      id: 'betting',
      name: 'Betting Top-up',
      description: 'SportyBet, Bet9ja, 1xBet',
      icon: TrendingUp,
      color: 'text-orange-500',
      bgColor: 'bg-orange-100'
    }
  ];

  // Fetch user's utility transaction data
  useEffect(() => {
    const fetchUtilityData = async () => {
      if (!user) return;
      
      try {
        setLoading(true);
        
        // Fetch recent wallet transactions instead of utility_transactions
        const { data: transactions, error: transError } = await supabase
          .from('wallet_transactions')
          .select('id, user_id, type, amount, status, created_at, description')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(10);

        if (transError) {
          console.error('Transaction fetch error:', transError);
        }

        setRecentTransactions(transactions || []);

        // Calculate total spent this month from wallet transactions
        const currentMonth = new Date().getMonth();
        const currentYear = new Date().getFullYear();
        const monthlySpent = transactions?.filter((t: any) => {
          const transDate = new Date(t.created_at);
          return transDate.getMonth() === currentMonth && 
                 transDate.getFullYear() === currentYear &&
                 t.status === 'completed';
        }).reduce((sum: number, t: any) => sum + Math.abs(t.amount), 0) || 0;

        setTotalSpent(monthlySpent);
      } catch (error) {
        console.error('Error fetching utility data:', error);
        setError('Failed to load utility data');
        toast({
          title: "Error",
          description: "Failed to load utility data. Please try again.",
          variant: "destructive"
        });
      } finally {
        setLoading(false);
      }
    };

    fetchUtilityData();
  }, [user, toast]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN'
    }).format(amount);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return 'bg-green-500';
      case 'pending':
        return 'bg-yellow-500';
      case 'overdue':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  const handlePayNow = (categoryId: string) => {
    setSelectedCategory(categoryId);
    setActiveTab("services");
    toast({
      title: "Payment Portal",
      description: `Switched to ${categoryId.replace('_', ' ')} payment portal`,
    });
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Utilities & Bills</h1>
          <p className="text-muted-foreground">Loading your utility services...</p>
        </div>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Utilities & Bills</h1>
        <p className="text-muted-foreground">Pay bills and top up accounts with Payscribe API integration</p>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="services">Pay Bills</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
          <TabsTrigger value="auto-pay">Auto-Pay</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">This Month Spent</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatCurrency(totalSpent)}</div>
                <p className="text-xs text-muted-foreground">All utilities combined</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Transactions</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{recentTransactions.length}</div>
                <p className="text-xs text-muted-foreground">Recent payments</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Available Services</CardTitle>
                <Gamepad2 className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{utilityCategories.length}</div>
                <p className="text-xs text-muted-foreground">Service categories</p>
              </CardContent>
            </Card>
          </div>

          {/* Service Categories Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {utilityCategories.map((category) => (
              <Card key={category.id} className="cursor-pointer hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center space-x-4">
                    <div className={`p-3 rounded-full ${category.bgColor}`}>
                      <category.icon className={`h-6 w-6 ${category.color}`} />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold">{category.name}</h3>
                      <p className="text-sm text-muted-foreground">{category.description}</p>
                      <Button 
                        size="sm" 
                        className="mt-2"
                        onClick={() => handlePayNow(category.id)}
                      >
                        Pay Now
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Recent Transactions */}
          {recentTransactions.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Recent Transactions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentTransactions.slice(0, 5).map((transaction: any) => (
                    <div key={transaction.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <p className="font-medium">{transaction.type?.replace('_', ' ') || 'Utility Payment'}</p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(transaction.created_at).toLocaleDateString()}
                        </p>
                        <p className="text-xs text-muted-foreground">Ref: {transaction.id?.substring(0, 8)}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">{formatCurrency(Math.abs(transaction.amount))}</p>
                        <Badge 
                          className={
                            transaction.status === 'completed' ? 'bg-green-500 text-white' :
                            transaction.status === 'pending' ? 'bg-yellow-500 text-white' :
                            'bg-red-500 text-white'
                          }
                        >
                          {transaction.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="services" className="space-y-4">
          <UtilityPaymentHub selectedCategory={selectedCategory} />
        </TabsContent>

        <TabsContent value="history" className="space-y-4">
          <div className="grid gap-6">
            {/* General Transaction History */}
            <Card>
              <CardHeader>
                <CardTitle>General Transaction History</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentTransactions.length > 0 ? (
                    recentTransactions.map((transaction: any) => (
                      <div key={transaction.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div>
                          <p className="font-medium">{transaction.type?.replace('_', ' ') || 'Utility Payment'}</p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(transaction.created_at).toLocaleDateString()}
                          </p>
                          <p className="text-xs text-muted-foreground">ID: {transaction.id?.substring(0, 8)}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold">{formatCurrency(Math.abs(transaction.amount))}</p>
                          <Badge className="bg-green-500 text-white">{transaction.status}</Badge>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8">
                      <p className="text-muted-foreground">No transactions yet</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Exam PIN Purchase History */}
            <ExamPinHistory />
          </div>
        </TabsContent>

        <TabsContent value="auto-pay" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Auto-Payment Settings</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Set up automatic payments</h3>
                <p className="text-muted-foreground mb-4">
                  Never miss a payment with our auto-pay feature
                </p>
                <Button onClick={() => setShowAutoDebitModal(true)}>Configure Auto-Pay</Button>
              </div>
            </CardContent>
          </Card>
          
          <AutoDebitSetupModal 
            isOpen={showAutoDebitModal}
            onClose={() => setShowAutoDebitModal(false)}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default UserUtilities;