import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Plug, 
  Settings, 
  Activity, 
  Key, 
  Globe, 
  CreditCard, 
  Shield,
  Zap,
  Truck,
  CheckCircle,
  XCircle,
  AlertCircle
} from "lucide-react";

export default function AdminIntegrations() {
  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <h1 className="text-2xl font-bold text-foreground">API Integrations</h1>
        <p className="text-muted-foreground">Manage third-party API integrations and service connections</p>
      </div>

      <Tabs defaultValue="payment" className="space-y-6">
        <TabsList>
          <TabsTrigger value="payment">Payment Gateways</TabsTrigger>
          <TabsTrigger value="utilities">Utility APIs</TabsTrigger>
          <TabsTrigger value="logistics">Logistics APIs</TabsTrigger>
          <TabsTrigger value="verification">Verification Services</TabsTrigger>
        </TabsList>

        <TabsContent value="payment" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Paystack</CardTitle>
                <Badge variant="default" className="bg-green-100 text-green-800">
                  <CheckCircle className="w-3 h-3 mr-1" />
                  Active
                </Badge>
              </CardHeader>
              <CardContent>
                <div className="flex items-center space-x-2 text-xs text-muted-foreground mb-3">
                  <CreditCard className="w-4 h-4" />
                  <span>Payment Processing</span>
                </div>
                <p className="text-sm text-muted-foreground mb-3">
                  Primary payment gateway for Nigerian transactions
                </p>
                <div className="flex space-x-2">
                  <Button size="sm" variant="outline">
                    <Settings className="w-3 h-3 mr-1" />
                    Configure
                  </Button>
                  <Button size="sm" variant="ghost">
                    <Activity className="w-3 h-3 mr-1" />
                    Logs
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Flutterwave</CardTitle>
                <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
                  <AlertCircle className="w-3 h-3 mr-1" />
                  Inactive
                </Badge>
              </CardHeader>
              <CardContent>
                <div className="flex items-center space-x-2 text-xs text-muted-foreground mb-3">
                  <CreditCard className="w-4 h-4" />
                  <span>Payment Processing</span>
                </div>
                <p className="text-sm text-muted-foreground mb-3">
                  Alternative payment gateway for diversification
                </p>
                <div className="flex space-x-2">
                  <Button size="sm" variant="outline">
                    <Settings className="w-3 h-3 mr-1" />
                    Setup
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="utilities" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">VTPass</CardTitle>
                <Badge variant="default" className="bg-green-100 text-green-800">
                  <CheckCircle className="w-3 h-3 mr-1" />
                  Active
                </Badge>
              </CardHeader>
              <CardContent>
                <div className="flex items-center space-x-2 text-xs text-muted-foreground mb-3">
                  <Zap className="w-4 h-4" />
                  <span>Utility Bills</span>
                </div>
                <p className="text-sm text-muted-foreground mb-3">
                  Electricity, water, and cable TV bill payments
                </p>
                <div className="flex space-x-2">
                  <Button size="sm" variant="outline">
                    <Settings className="w-3 h-3 mr-1" />
                    Configure
                  </Button>
                  <Button size="sm" variant="ghost">
                    <Activity className="w-3 h-3 mr-1" />
                    Logs
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">OnePipe</CardTitle>
                <Badge variant="default" className="bg-green-100 text-green-800">
                  <CheckCircle className="w-3 h-3 mr-1" />
                  Active
                </Badge>
              </CardHeader>
              <CardContent>
                <div className="flex items-center space-x-2 text-xs text-muted-foreground mb-3">
                  <Globe className="w-4 h-4" />
                  <span>Financial Services</span>
                </div>
                <p className="text-sm text-muted-foreground mb-3">
                  Banking and financial service integrations
                </p>
                <div className="flex space-x-2">
                  <Button size="sm" variant="outline">
                    <Settings className="w-3 h-3 mr-1" />
                    Configure
                  </Button>
                  <Button size="sm" variant="ghost">
                    <Activity className="w-3 h-3 mr-1" />
                    Logs
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="logistics" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">GIG Logistics</CardTitle>
                <Badge variant="default" className="bg-green-100 text-green-800">
                  <CheckCircle className="w-3 h-3 mr-1" />
                  Active
                </Badge>
              </CardHeader>
              <CardContent>
                <div className="flex items-center space-x-2 text-xs text-muted-foreground mb-3">
                  <Truck className="w-4 h-4" />
                  <span>Delivery Services</span>
                </div>
                <p className="text-sm text-muted-foreground mb-3">
                  Last-mile delivery and logistics solutions
                </p>
                <div className="flex space-x-2">
                  <Button size="sm" variant="outline">
                    <Settings className="w-3 h-3 mr-1" />
                    Configure
                  </Button>
                  <Button size="sm" variant="ghost">
                    <Activity className="w-3 h-3 mr-1" />
                    Logs
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Kwik Delivery</CardTitle>
                <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
                  <AlertCircle className="w-3 h-3 mr-1" />
                  Inactive
                </Badge>
              </CardHeader>
              <CardContent>
                <div className="flex items-center space-x-2 text-xs text-muted-foreground mb-3">
                  <Truck className="w-4 h-4" />
                  <span>Delivery Services</span>
                </div>
                <p className="text-sm text-muted-foreground mb-3">
                  Alternative logistics provider for redundancy
                </p>
                <div className="flex space-x-2">
                  <Button size="sm" variant="outline">
                    <Settings className="w-3 h-3 mr-1" />
                    Setup
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="verification" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Prembly</CardTitle>
                <Badge variant="default" className="bg-green-100 text-green-800">
                  <CheckCircle className="w-3 h-3 mr-1" />
                  Active
                </Badge>
              </CardHeader>
              <CardContent>
                <div className="flex items-center space-x-2 text-xs text-muted-foreground mb-3">
                  <Shield className="w-4 h-4" />
                  <span>Identity Verification</span>
                </div>
                <p className="text-sm text-muted-foreground mb-3">
                  BVN, NIN, and document verification services
                </p>
                <div className="flex space-x-2">
                  <Button size="sm" variant="outline">
                    <Settings className="w-3 h-3 mr-1" />
                    Configure
                  </Button>
                  <Button size="sm" variant="ghost">
                    <Activity className="w-3 h-3 mr-1" />
                    Logs
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Smile ID</CardTitle>
                <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
                  <AlertCircle className="w-3 h-3 mr-1" />
                  Inactive
                </Badge>
              </CardHeader>
              <CardContent>
                <div className="flex items-center space-x-2 text-xs text-muted-foreground mb-3">
                  <Shield className="w-4 h-4" />
                  <span>Identity Verification</span>
                </div>
                <p className="text-sm text-muted-foreground mb-3">
                  Facial recognition and KYC verification
                </p>
                <div className="flex space-x-2">
                  <Button size="sm" variant="outline">
                    <Settings className="w-3 h-3 mr-1" />
                    Setup
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Key className="w-5 h-5 mr-2" />
            API Keys & Configuration
          </CardTitle>
          <CardDescription>
            Manage API keys and configuration settings for all integrations
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div>
                <p className="font-medium">Environment</p>
                <p className="text-sm text-muted-foreground">Current API environment setting</p>
              </div>
              <Badge variant="outline">Production</Badge>
            </div>
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div>
                <p className="font-medium">Webhook Security</p>
                <p className="text-sm text-muted-foreground">Webhook endpoint validation</p>
              </div>
              <Badge variant="default" className="bg-green-100 text-green-800">Enabled</Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}