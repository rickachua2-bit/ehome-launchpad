import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { UtilityPaymentFlow } from '@/components/UtilityPaymentFlow';
import { UtilityTransactionHistory } from '@/components/UtilityTransactionHistory';
import { WalletCard } from '@/components/WalletCard';
import { useUtilities } from '@/hooks/useUtilities';
import { UtilityPaymentHub } from '@/components/UtilityPaymentHub';
import { 
  Zap, 
  Wifi, 
  Tv, 
  Smartphone,
  Clock,
  Shield,
  CheckCircle,
  TrendingUp,
  Users,
  Award,
  MapPin,
  ArrowRight,
  Search,
  Filter,
  History,
  Settings,
  Plus,
  CreditCard,
  Timer,
  Bell
} from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

const Utilities = () => {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProvider, setSelectedProvider] = useState('');
  const [showAddFunds, setShowAddFunds] = useState(false);
  const [showWithdraw, setShowWithdraw] = useState(false);
  
  const { bills, recurringPayments, loading } = useUtilities();

  const utilityCategories = [
    {
      id: 'electricity',
      name: 'Electricity Bills',
      icon: Zap,
      color: 'text-accent',
      bgColor: 'bg-accent/10',
      description: 'Pay electricity bills from all major DISCOs',
      providers: ['IKEDC', 'PHED', 'EEDC', 'AEDC', 'KEDC'],
      avgAmount: '₦8,500',
      count: 150000
    },
    {
      id: 'airtime',
      name: 'Airtime & Data',
      icon: Smartphone,
      color: 'text-primary',
      bgColor: 'bg-primary/10',
      description: 'Buy airtime and data for all networks',
      providers: ['MTN', 'Airtel', 'Glo', '9mobile'],
      avgAmount: '₦2,000',
      count: 500000
    },
    {
      id: 'cable',
      name: 'Cable TV',
      icon: Tv,
      color: 'text-warning',
      bgColor: 'bg-warning/10',
      description: 'Subscribe to cable TV and streaming services',
      providers: ['DSTV', 'GOTV', 'Startimes'],
      avgAmount: '₦4,200',
      count: 85000
    },
    {
      id: 'internet',
      name: 'Internet Bills',
      icon: Wifi,
      color: 'text-info',
      bgColor: 'bg-info/10',
      description: 'Pay for internet services and WiFi subscriptions',
      providers: ['Smile', 'Spectranet', 'Swift'],
      avgAmount: '₦12,000',
      count: 45000
    },
    {
      id: 'betting',
      name: 'Betting Top-Up',
      icon: TrendingUp,
      color: 'text-success',
      bgColor: 'bg-success/10',
      description: 'Fund your betting accounts instantly',
      providers: ['Bet9ja', 'SportyBet', 'NairaBet', '1xBet', 'BetKing'],
      avgAmount: '₦5,000',
      count: 75000
    }
  ];

  const recentTransactions = [
    {
      id: 1,
      type: 'Electricity',
      provider: 'IKEDC',
      amount: 8500,
      status: 'completed',
      date: '2024-01-20',
      reference: 'ELC20240120001'
    },
    {
      id: 2,
      type: 'Airtime',
      provider: 'MTN',
      amount: 1000,
      status: 'completed',
      date: '2024-01-19',
      reference: 'AIR20240119001'
    },
    {
      id: 3,
      type: 'Cable TV',
      provider: 'DSTV',
      amount: 4200,
      status: 'pending',
      date: '2024-01-18',
      reference: 'TV20240118001'
    }
  ];

  const quickActions = [
    { label: 'Pay Electricity', icon: Zap, category: 'electricity' },
    { label: 'Buy Airtime', icon: Smartphone, category: 'airtime' },
    { label: 'Cable TV', icon: Tv, category: 'cable' },
    { label: 'Internet', icon: Wifi, category: 'internet' },
    { label: 'Fund Betting', icon: TrendingUp, category: 'betting' }
  ];

  const whyChooseUs = [
    {
      icon: CheckCircle,
      title: 'Instant Payment',
      description: 'Bills paid instantly with confirmation SMS'
    },
    {
      icon: Shield,
      title: 'Secure Transactions',
      description: '100% secure payments with bank-level encryption'
    },
    {
      icon: Timer,
      title: 'Auto-Pay Setup',
      description: 'Never miss a bill with automated payments'
    },
    {
      icon: CreditCard,
      title: 'Multiple Payment Options',
      description: 'Pay with wallet, cards, or bank transfer'
    }
  ];

  const stats = [
    { label: 'Bills Paid Monthly', value: '1M+', icon: TrendingUp },
    { label: 'Happy Customers', value: '250K+', icon: Users },
    { label: 'Service Providers', value: '50+', icon: Award },
    { label: 'Cities Covered', value: '36', icon: MapPin }
  ];

  const handleCategoryClick = (categoryId: string) => {
    setSelectedCategory(categoryId);
    // Auto-switch to pay tab when category is selected
    const payTab = document.querySelector('[value="pay"]') as HTMLButtonElement;
    if (payTab) {
      payTab.click();
    }
  };

  const formatCurrency = (amount: number) => {
    return `₦${amount.toLocaleString()}`;
  };

  const unpaidBills = bills.filter(bill => bill.status === 'unpaid');
  const activeRecurringPayments = recurringPayments.filter(rp => rp.is_active);

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary via-primary/90 to-primary-dark">
        <div className="absolute inset-0 bg-[url('/api/placeholder/1920/800')] bg-cover bg-center opacity-10" />
        <div className="relative container mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="text-center text-white">
            <Badge className="mb-6 bg-accent/20 text-accent-foreground border-accent/30">
              Utility Payments
            </Badge>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 animate-fade-in">
              Never Miss a Bill
              <span className="block text-accent">Again</span>
            </h1>
            <p className="text-xl sm:text-2xl mb-12 max-w-3xl mx-auto opacity-90">
              Pay all your utility bills and fund betting accounts in one app - Electricity, Airtime, Cable TV, Internet, Betting and more
            </p>

            {/* Quick Search */}
            <div className="max-w-3xl mx-auto bg-white/95 backdrop-blur-sm rounded-2xl p-6 shadow-2xl animate-scale-in">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Service Type</label>
                  <div className="relative">
                    <Zap className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-5 w-5" />
                    <Input
                      type="text"
                      placeholder="Electricity, Airtime, Betting..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10 h-12 border-0 bg-muted"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Provider</label>
                  <div className="relative">
                    <Input
                      type="text"
                      placeholder="IKEDC, MTN, Bet9ja..."
                      value={selectedProvider}
                      onChange={(e) => setSelectedProvider(e.target.value)}
                      className="h-12 border-0 bg-muted"
                    />
                  </div>
                </div>
                
                <Button className="btn-hero h-12 bg-primary hover:bg-primary-dark">
                  <Search className="w-5 h-5 mr-2" />
                  Pay Bill
                </Button>
              </div>

              {/* Quick Actions */}
              <div className="flex flex-wrap gap-3 mt-6 justify-center">
                {quickActions.map((action) => {
                  const Icon = action.icon;
                  return (
                    <Button 
                      key={action.category}
                      variant="secondary"
                      size="sm"
                      onClick={() => handleCategoryClick(action.category)}
                      className="bg-white text-primary border-2 border-primary hover:bg-primary hover:text-white shadow-soft hover:shadow-medium transition-all duration-300"
                    >
                      <Icon className="w-4 h-4 mr-2" />
                      {action.label}
                    </Button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 bg-secondary/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <div key={index} className="text-center">
                  <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <Icon className="w-8 h-8 text-primary" />
                  </div>
                  <div className="text-3xl font-bold text-foreground mb-1">{stat.value}</div>
                  <div className="text-sm text-muted-foreground">{stat.label}</div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Utility Categories */}
      <section className="section-padding">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">
              All Your Bills in One Place
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Pay electricity, buy airtime, subscribe to cable TV, fund betting accounts and more - all with instant confirmation
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
            {utilityCategories.map((category) => {
              const Icon = category.icon;
              return (
                <Card 
                  key={category.id} 
                  className="card-elevated group cursor-pointer hover:scale-105 transition-all duration-300"
                  onClick={() => handleCategoryClick(category.id)}
                >
                  <CardHeader className="text-center pb-2">
                    <div className={`w-16 h-16 ${category.bgColor} rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform`}>
                      <Icon className={`w-8 h-8 ${category.color}`} />
                    </div>
                    <CardTitle className="text-lg">{category.name}</CardTitle>
                    <div className="flex flex-wrap gap-1 justify-center mb-2">
                      {category.providers.slice(0, 3).map((provider, idx) => (
                        <Badge key={idx} variant="secondary" className="text-xs">
                          {provider}
                        </Badge>
                      ))}
                      {category.providers.length > 3 && (
                        <Badge variant="secondary" className="text-xs">
                          +{category.providers.length - 3}
                        </Badge>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="text-center">
                    <p className="text-muted-foreground text-sm mb-3">
                      {category.description}
                    </p>
                    <div className="flex justify-between items-center mb-4">
                      <span className="text-xs text-muted-foreground">Avg. Amount</span>
                      <span className="font-semibold text-sm">{category.avgAmount}</span>
                    </div>
                    <Button className="w-full btn-primary group-hover:bg-primary-dark">
                      Pay Now
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Dashboard Section */}
      <section className="section-padding bg-secondary/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Wallet & Quick Stats */}
            <div className="space-y-6">
              <WalletCard 
                onAddFunds={() => setShowAddFunds(true)}
                onWithdraw={() => setShowWithdraw(true)}
              />
              
              <Card className="card-elevated">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <TrendingUp className="w-5 h-5" />
                    Your Overview
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Unpaid Bills</span>
                    <Badge variant={unpaidBills.length > 0 ? "destructive" : "secondary"}>
                      {unpaidBills.length}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Auto-Pay Active</span>
                    <Badge variant="secondary" className="bg-success/10 text-success">
                      {activeRecurringPayments.length}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">This Month</span>
                    <span className="font-semibold">
                      {formatCurrency(bills.reduce((sum, bill) => sum + (bill.status === 'paid' ? bill.total_amount : 0), 0))}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              <Tabs defaultValue="pay" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="pay" className="flex items-center gap-2">
                    <Zap className="w-4 h-4" />
                    Pay Bills
                  </TabsTrigger>
                  <TabsTrigger value="history" className="flex items-center gap-2">
                    <History className="w-4 h-4" />
                    History
                  </TabsTrigger>
                  <TabsTrigger value="autopay" className="flex items-center gap-2">
                    <Timer className="w-4 h-4" />
                    Auto-Pay
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="pay" className="space-y-6">
                  <UtilityPaymentHub selectedCategory={selectedCategory} />
                </TabsContent>

                <TabsContent value="history" className="space-y-6">
                  <Card className="card-elevated">
                    <CardHeader>
                      <CardTitle className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <History className="w-5 h-5" />
                          Recent Transactions
                        </div>
                        <Button variant="outline" size="sm">
                          <Filter className="w-4 h-4 mr-2" />
                          Filter
                        </Button>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {recentTransactions.map((transaction) => (
                          <div key={transaction.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                            <div className="flex items-center gap-3">
                              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                                transaction.status === 'completed' ? 'bg-success/10' : 'bg-warning/10'
                              }`}>
                                <Zap className={`w-5 h-5 ${
                                  transaction.status === 'completed' ? 'text-success' : 'text-warning'
                                }`} />
                              </div>
                              <div>
                                <p className="font-medium">{transaction.type} - {transaction.provider}</p>
                                <p className="text-sm text-muted-foreground">
                                  {new Date(transaction.date).toLocaleDateString()} • {transaction.reference}
                                </p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="font-semibold">{formatCurrency(transaction.amount)}</p>
                              <Badge 
                                variant={transaction.status === 'completed' ? 'default' : 'secondary'}
                                className={transaction.status === 'completed' ? 'bg-success text-success-foreground' : ''}
                              >
                                {transaction.status}
                              </Badge>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="autopay" className="space-y-6">
                  <Card className="card-elevated">
                    <CardHeader>
                      <CardTitle className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Timer className="w-5 h-5" />
                          Automatic Payments
                        </div>
                        <Button size="sm" className="btn-primary">
                          <Plus className="w-4 h-4 mr-2" />
                          Add Auto-Pay
                        </Button>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      {activeRecurringPayments.length === 0 ? (
                        <div className="text-center py-8">
                          <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                            <Timer className="w-8 h-8 text-primary" />
                          </div>
                          <h3 className="font-semibold mb-2">Set Up Auto-Pay</h3>
                          <p className="text-muted-foreground mb-6">Never miss a bill payment again with automatic scheduling</p>
                          <Button className="btn-primary">
                            <Bell className="w-4 h-4 mr-2" />
                            Enable Auto-Pay
                          </Button>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {activeRecurringPayments.map((recurring) => (
                            <div key={recurring.id} className="flex items-center justify-between p-4 border rounded-lg">
                              <div>
                                <p className="font-medium">{recurring.provider.name}</p>
                                <p className="text-sm text-muted-foreground">
                                  Every {recurring.frequency} • Next: {recurring.next_payment_date ? new Date(recurring.next_payment_date).toLocaleDateString() : 'Not scheduled'}
                                </p>
                              </div>
                              <div className="flex items-center gap-2">
                                {recurring.amount && (
                                  <span className="font-semibold">{formatCurrency(recurring.amount)}</span>
                                )}
                                <Button size="sm" variant="outline">Manage</Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="section-padding">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">
              Why Pay Bills with eHomes?
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Safe, fast, and convenient utility payments with rewards and cashback
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {whyChooseUs.map((item, index) => {
              const Icon = item.icon;
              return (
                <div key={index} className="text-center">
                  <div className="w-16 h-16 bg-gradient-to-r from-primary to-accent rounded-2xl flex items-center justify-center mx-auto mb-6">
                    <Icon className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold mb-3">{item.title}</h3>
                  <p className="text-muted-foreground">{item.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-primary to-primary-dark text-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold mb-6">
            Start Paying Bills Smarter Today
          </h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto opacity-90">
            Join over 250,000 Nigerians who trust eHomes for their utility payments
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/signup">
              <Button 
                size="lg" 
                className="bg-white text-primary hover:bg-white/90 hover:shadow-lg transition-all duration-300"
              >
                Pay Your First Bill
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
            <Link to="/signup">
              <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10 hover:shadow-lg transition-all duration-300">
                Set Up Auto-Pay
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Payment Flow Dialog */}
      <Dialog open={selectedCategory !== null} onOpenChange={() => setSelectedCategory(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              Pay {selectedCategory ? selectedCategory.charAt(0).toUpperCase() + selectedCategory.slice(1) : 'Utility'} Bill
            </DialogTitle>
          </DialogHeader>
          {selectedCategory && (
            <UtilityPaymentFlow 
              category={selectedCategory} 
              onClose={() => setSelectedCategory(null)} 
            />
          )}
        </DialogContent>
      </Dialog>

      <Footer />
    </div>
  );
};

export default Utilities;