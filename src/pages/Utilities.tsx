import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { UtilityPaymentFlow } from '@/components/UtilityPaymentFlow';
import { UtilityTransactionHistory } from '@/components/UtilityTransactionHistory';
import { WalletCard } from '@/components/WalletCard';
import { useUtilities } from '@/hooks/useUtilities';
import { UtilityPaymentHub } from '@/components/UtilityPaymentHub';
import { Zap, Droplets, Wifi, Trash2, Plus, History, Settings, Clock } from 'lucide-react';

const Utilities = () => {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [showAddFunds, setShowAddFunds] = useState(false);
  const [showWithdraw, setShowWithdraw] = useState(false);
  
  const { bills, recurringPayments, loading } = useUtilities();

  const categories = [
    {
      id: 'electricity',
      name: 'Electricity',
      icon: Zap,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-600/10',
      description: 'Pay electricity bills and monitor energy consumption'
    },
    {
      id: 'water',
      name: 'Water',
      icon: Droplets,
      color: 'text-blue-600',
      bgColor: 'bg-blue-600/10',
      description: 'Water bill payments with usage tracking and alerts'
    },
    {
      id: 'internet',
      name: 'Internet',
      icon: Wifi,
      color: 'text-purple-600',
      bgColor: 'bg-purple-600/10',
      description: 'Compare and pay internet service provider bills'
    },
    {
      id: 'waste',
      name: 'Waste Management',
      icon: Trash2,
      color: 'text-green-600',
      bgColor: 'bg-green-600/10',
      description: 'Waste collection and management services'
    }
  ];

  const handleCategoryClick = (categoryId: string) => {
    setSelectedCategory(categoryId);
  };

  const unpaidBills = bills.filter(bill => bill.status === 'unpaid');
  const activeRecurringPayments = recurringPayments.filter(rp => rp.is_active);

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Zap className="w-10 h-10 text-primary" />
          </div>
          <h1 className="text-4xl lg:text-5xl font-bold mb-4">Utilities & Bills</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Manage and pay all your utility bills in one convenient platform
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Wallet & Quick Stats */}
          <div className="space-y-6">
            <WalletCard 
              onAddFunds={() => setShowAddFunds(true)}
              onWithdraw={() => setShowWithdraw(true)}
            />
            
            {/* Quick Stats */}
            <Card className="card-elevated">
              <CardHeader>
                <CardTitle className="text-lg">Quick Overview</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Unpaid Bills</span>
                  <span className="font-semibold text-red-600">{unpaidBills.length}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Auto-Pay Active</span>
                  <span className="font-semibold text-green-600">{activeRecurringPayments.length}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">This Month</span>
                  <span className="font-semibold">₦{bills.reduce((sum, bill) => sum + (bill.status === 'paid' ? bill.total_amount : 0), 0).toFixed(2)}</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Main Content */}
          <div className="lg:col-span-2 space-y-6">
            <Tabs defaultValue="categories" className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="categories" className="flex items-center gap-2">
                  <Zap className="w-4 h-4" />
                  Pay Bills
                </TabsTrigger>
                <TabsTrigger value="nigerian-hub" className="flex items-center gap-2">
                  <Zap className="w-4 h-4" />
                  Nigerian Hub
                </TabsTrigger>
                <TabsTrigger value="history" className="flex items-center gap-2">
                  <History className="w-4 h-4" />
                  History
                </TabsTrigger>
                <TabsTrigger value="autopay" className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  Auto-Pay
                </TabsTrigger>
              </TabsList>

              <TabsContent value="categories" className="space-y-6">
                {/* Category Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {categories.map((category) => {
                    const Icon = category.icon;
                    return (
                      <Card 
                        key={category.id} 
                        className="card-elevated cursor-pointer hover:shadow-lg transition-shadow"
                        onClick={() => handleCategoryClick(category.id)}
                      >
                        <CardHeader className="text-center">
                          <div className={`w-12 h-12 ${category.bgColor} rounded-xl flex items-center justify-center mx-auto mb-4`}>
                            <Icon className={`w-6 h-6 ${category.color}`} />
                          </div>
                          <CardTitle className="text-lg">{category.name}</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <p className="text-muted-foreground text-center text-sm mb-4">
                            {category.description}
                          </p>
                          <Button className="w-full">
                            Pay Now
                          </Button>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>

                {/* Unpaid Bills Section */}
                {unpaidBills.length > 0 && (
                  <Card className="card-elevated">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Settings className="w-5 h-5" />
                        Pending Bills
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {unpaidBills.slice(0, 3).map((bill) => (
                          <div key={bill.id} className="flex items-center justify-between p-3 border rounded-lg">
                            <div>
                              <p className="font-medium">{bill.provider.name}</p>
                              <p className="text-sm text-muted-foreground">
                                Due: {new Date(bill.due_date).toLocaleDateString()}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="font-semibold">₦{bill.total_amount.toFixed(2)}</p>
                              <Button size="sm" variant="outline">Pay Now</Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>

              <TabsContent value="nigerian-hub">
                <UtilityPaymentHub />
              </TabsContent>

              <TabsContent value="history">
                <UtilityTransactionHistory />
              </TabsContent>

              <TabsContent value="autopay">
                <Card className="card-elevated">
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Clock className="w-5 h-5" />
                        Automatic Payments
                      </div>
                      <Button size="sm">
                        <Plus className="w-4 h-4 mr-2" />
                        Add Auto-Pay
                      </Button>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {activeRecurringPayments.length === 0 ? (
                      <div className="text-center py-8">
                        <Clock className="w-12 h-12 mx-auto mb-4 text-muted-foreground/50" />
                        <h3 className="font-medium mb-2">No Automatic Payments</h3>
                        <p className="text-muted-foreground mb-4">Set up recurring payments for your regular bills</p>
                        <Button>Set Up Auto-Pay</Button>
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
                                <span className="font-semibold">₦{recurring.amount.toFixed(2)}</span>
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

        {/* Payment Flow Dialog */}
        <Dialog open={selectedCategory !== null} onOpenChange={() => setSelectedCategory(null)}>
          <DialogContent className="max-w-md">
            {selectedCategory && (
              <UtilityPaymentFlow 
                category={selectedCategory} 
                onClose={() => setSelectedCategory(null)} 
              />
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default Utilities;