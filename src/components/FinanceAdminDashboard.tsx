import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { usePermissions } from '@/hooks/usePermissions';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  DollarSign, 
  CreditCard, 
  Wallet, 
  TrendingUp, 
  FileText, 
  Shield,
  Eye,
  Settings
} from 'lucide-react';
import { AdminManagement } from './AdminManagement';

export const FinanceAdminDashboard = () => {
  const { isFinanceAdmin, getAccessibleModules } = usePermissions();
  const accessibleModules = getAccessibleModules();

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Finance Admin Dashboard</h1>
            <p className="text-muted-foreground">Manage payments, escrow, wallets, and financial operations</p>
          </div>
          <Badge className="bg-green-500 text-white">
            <Shield className="w-3 h-3 mr-1" />
            Finance Admin
          </Badge>
        </div>

        {/* Access Summary */}
        <Card>
          <CardHeader>
            <CardTitle>Your Access Permissions</CardTitle>
            <CardDescription>Modules and operations you have access to</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {accessibleModules.map((module) => (
                <div key={module} className="flex items-center p-3 border rounded-lg">
                  <div className="w-2 h-2 rounded-full bg-green-500 mr-2" />
                  <span className="capitalize text-sm">{module.replace('_', ' ')}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Finance Modules */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Payments Management */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="w-5 h-5" />
                Payments
              </CardTitle>
              <CardDescription>Process and manage all payments</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <Button className="w-full justify-start" variant="outline">
                  <Eye className="w-4 h-4 mr-2" />
                  View Transactions
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <Settings className="w-4 h-4 mr-2" />
                  Process Refunds
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Escrow Management */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5" />
                Escrow
              </CardTitle>
              <CardDescription>Manage escrow transactions and releases</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <Button className="w-full justify-start" variant="outline">
                  <Eye className="w-4 h-4 mr-2" />
                  View Escrow Accounts
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <Settings className="w-4 h-4 mr-2" />
                  Process Releases
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Wallet Management */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Wallet className="w-5 h-5" />
                Wallets
              </CardTitle>
              <CardDescription>Monitor user wallet balances and transactions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <Button className="w-full justify-start" variant="outline">
                  <Eye className="w-4 h-4 mr-2" />
                  View Wallets
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <Settings className="w-4 h-4 mr-2" />
                  Manage Balances
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Commission Reports */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Commissions
              </CardTitle>
              <CardDescription>Track and generate commission reports</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <Button className="w-full justify-start" variant="outline">
                  <Eye className="w-4 h-4 mr-2" />
                  View Reports
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <FileText className="w-4 h-4 mr-2" />
                  Generate Statements
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Financial Analytics */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Analytics
              </CardTitle>
              <CardDescription>Financial performance and insights</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <Button className="w-full justify-start" variant="outline">
                  <Eye className="w-4 h-4 mr-2" />
                  Revenue Reports
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <TrendingUp className="w-4 h-4 mr-2" />
                  Performance Metrics
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* User Financial Data */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="w-5 h-5" />
                User Accounts
              </CardTitle>
              <CardDescription>View user financial information</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <Button className="w-full justify-start" variant="outline">
                  <Eye className="w-4 h-4 mr-2" />
                  User Profiles
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <FileText className="w-4 h-4 mr-2" />
                  Transaction History
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Access Restrictions Notice */}
        <Card className="border-orange-200 bg-orange-50">
          <CardHeader>
            <CardTitle className="text-orange-800">Access Restrictions</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-orange-700 text-sm">
              As a Finance Admin, you have read and update access to financial modules only. 
              You cannot modify properties, user roles, or access system settings. 
              Contact a Super Admin for assistance with non-financial operations.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};