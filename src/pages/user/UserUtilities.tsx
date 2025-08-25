import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Zap, Droplets, Wifi, Trash2, Calendar, DollarSign, Clock } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

const UserUtilities = () => {
  const [selectedUtility, setSelectedUtility] = useState("");
  const navigate = useNavigate();

  // Mock utility bills data
  const utilityBills = [
    {
      id: 1,
      type: "Electricity",
      provider: "IKEDC",
      amount: 15000,
      dueDate: "2024-02-15",
      status: "pending",
      meterNumber: "12345678901",
      icon: Zap,
      color: "text-yellow-500"
    },
    {
      id: 2,
      type: "Water",
      provider: "Lagos Water Corp",
      amount: 8000,
      dueDate: "2024-02-20",
      status: "overdue",
      meterNumber: "WTR987654321",
      icon: Droplets,
      color: "text-blue-500"
    },
    {
      id: 3,
      type: "Internet",
      provider: "MTN",
      amount: 12000,
      dueDate: "2024-02-10",
      status: "paid",
      accountNumber: "INT123456789",
      icon: Wifi,
      color: "text-green-500"
    }
  ];

  const paymentHistory = [
    {
      id: 1,
      type: "Electricity",
      amount: 15000,
      date: "2024-01-15",
      status: "completed",
      reference: "PAY123456789"
    },
    {
      id: 2,
      type: "Water",
      amount: 8000,
      date: "2024-01-20",
      status: "completed",
      reference: "PAY987654321"
    }
  ];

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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Utilities & Bills</h1>
        <p className="text-muted-foreground">Manage and pay your utility bills</p>
      </div>

      <Tabs defaultValue="bills" className="space-y-4">
        <TabsList>
          <TabsTrigger value="bills">Current Bills</TabsTrigger>
          <TabsTrigger value="payment">Quick Payment</TabsTrigger>
          <TabsTrigger value="history">Payment History</TabsTrigger>
          <TabsTrigger value="auto-pay">Auto-Payment</TabsTrigger>
        </TabsList>

        <TabsContent value="bills" className="space-y-4">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Outstanding</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatCurrency(23000)}</div>
                <p className="text-xs text-muted-foreground">2 bills pending</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Next Due</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">Feb 10</div>
                <p className="text-xs text-muted-foreground">Internet bill</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">This Month</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatCurrency(35000)}</div>
                <p className="text-xs text-muted-foreground">Total paid</p>
              </CardContent>
            </Card>
          </div>

          {/* Bills List */}
          <div className="space-y-4">
            {utilityBills.map((bill) => (
              <Card key={bill.id}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className={`p-3 rounded-full bg-muted ${bill.color}`}>
                        <bill.icon className="h-6 w-6" />
                      </div>
                      <div>
                        <h3 className="font-semibold">{bill.type}</h3>
                        <p className="text-sm text-muted-foreground">{bill.provider}</p>
                        <p className="text-xs text-muted-foreground">
                          {bill.meterNumber || bill.accountNumber}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold">{formatCurrency(bill.amount)}</p>
                      <p className="text-sm text-muted-foreground">
                        Due: {new Date(bill.dueDate).toLocaleDateString()}
                      </p>
                      <Badge className={`${getStatusColor(bill.status)} text-white mt-1`}>
                        {bill.status}
                      </Badge>
                    </div>
                    <div className="flex gap-2">
                      {bill.status !== 'paid' && (
                        <Button onClick={() => navigate(`/dashboard/user/utilities/pay/${bill.id}`)}>Pay Now</Button>
                      )}
                      <Button variant="outline" onClick={() => navigate(`/dashboard/user/utilities/${bill.id}`)}>View Details</Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="payment" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Quick Payment</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { icon: Zap, label: "Electricity", value: "electricity" },
                  { icon: Droplets, label: "Water", value: "water" },
                  { icon: Wifi, label: "Internet", value: "internet" },
                  { icon: Trash2, label: "Waste", value: "waste" }
                ].map((utility) => (
                  <Button
                    key={utility.value}
                    variant={selectedUtility === utility.value ? "default" : "outline"}
                    className="h-20 flex flex-col items-center justify-center gap-2"
                    onClick={() => setSelectedUtility(utility.value)}
                  >
                    <utility.icon className="h-6 w-6" />
                    <span className="text-sm">{utility.label}</span>
                  </Button>
                ))}
              </div>

              {selectedUtility && (
                <div className="space-y-4 mt-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium">Meter/Account Number</label>
                      <Input placeholder="Enter meter number" />
                    </div>
                    <div>
                      <label className="text-sm font-medium">Amount</label>
                      <Input placeholder="Enter amount" type="number" />
                    </div>
                  </div>
                  <Button className="w-full" onClick={() => navigate('/dashboard/user/wallet')}>Pay Bill</Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Payment History</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {paymentHistory.map((payment) => (
                  <div key={payment.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <p className="font-medium">{payment.type}</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(payment.date).toLocaleDateString()}
                      </p>
                      <p className="text-xs text-muted-foreground">Ref: {payment.reference}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">{formatCurrency(payment.amount)}</p>
                      <Badge className="bg-green-500 text-white">Completed</Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="auto-pay">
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
                <Button onClick={() => navigate('/dashboard/user/utilities/auto-pay/setup')}>Configure Auto-Pay</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default UserUtilities;