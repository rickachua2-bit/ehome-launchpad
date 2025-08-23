import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { usePermissions } from '@/hooks/usePermissions';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  MessageSquare, 
  AlertTriangle, 
  FileText, 
  Bell, 
  Users, 
  Shield,
  Eye,
  Settings,
  Send
} from 'lucide-react';

export const SupportAdminDashboard = () => {
  const { isSupportAdmin, getAccessibleModules } = usePermissions();
  const accessibleModules = getAccessibleModules();

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Support Admin Dashboard</h1>
            <p className="text-muted-foreground">Handle disputes, support tickets, and user communications</p>
          </div>
          <Badge className="bg-orange-500 text-white">
            <Shield className="w-3 h-3 mr-1" />
            Support Admin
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
                  <div className="w-2 h-2 rounded-full bg-orange-500 mr-2" />
                  <span className="capitalize text-sm">{module.replace('_', ' ')}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Support Modules */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Dispute Resolution */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" />
                Disputes
              </CardTitle>
              <CardDescription>Resolve user disputes and conflicts</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <Button className="w-full justify-start" variant="outline">
                  <Eye className="w-4 h-4 mr-2" />
                  View Open Disputes
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <Settings className="w-4 h-4 mr-2" />
                  Resolve Disputes
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <MessageSquare className="w-4 h-4 mr-2" />
                  Contact Parties
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Contract Review */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Contracts
              </CardTitle>
              <CardDescription>Review contracts related to disputes</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <Button className="w-full justify-start" variant="outline">
                  <Eye className="w-4 h-4 mr-2" />
                  View Contracts
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <FileText className="w-4 h-4 mr-2" />
                  Contract Details
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <AlertTriangle className="w-4 h-4 mr-2" />
                  Flag Issues
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Notifications */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="w-5 h-5" />
                Notifications
              </CardTitle>
              <CardDescription>Send notifications to users and stakeholders</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <Button className="w-full justify-start" variant="outline">
                  <Send className="w-4 h-4 mr-2" />
                  Send Notifications
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <Eye className="w-4 h-4 mr-2" />
                  View Sent Messages
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <Settings className="w-4 h-4 mr-2" />
                  Manage Templates
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* User Support */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                User Support
              </CardTitle>
              <CardDescription>Access user information for support purposes</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <Button className="w-full justify-start" variant="outline">
                  <Eye className="w-4 h-4 mr-2" />
                  View User Profiles
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <MessageSquare className="w-4 h-4 mr-2" />
                  Contact Users
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Agent Support */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5" />
                Agent Support
              </CardTitle>
              <CardDescription>Assist agents with platform issues</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <Button className="w-full justify-start" variant="outline">
                  <Eye className="w-4 h-4 mr-2" />
                  View Agent Profiles
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <MessageSquare className="w-4 h-4 mr-2" />
                  Agent Communications
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Developer Support */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                Developer Support
              </CardTitle>
              <CardDescription>Support property developers and partners</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <Button className="w-full justify-start" variant="outline">
                  <Eye className="w-4 h-4 mr-2" />
                  View Developer Profiles
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <FileText className="w-4 h-4 mr-2" />
                  Review Issues
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common support tasks and shortcuts</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Button variant="outline" className="h-auto p-4 flex flex-col items-center">
                <AlertTriangle className="w-6 h-6 mb-2" />
                <span>Urgent Disputes</span>
              </Button>
              <Button variant="outline" className="h-auto p-4 flex flex-col items-center">
                <MessageSquare className="w-6 h-6 mb-2" />
                <span>Pending Messages</span>
              </Button>
              <Button variant="outline" className="h-auto p-4 flex flex-col items-center">
                <Bell className="w-6 h-6 mb-2" />
                <span>Broadcast Alert</span>
              </Button>
              <Button variant="outline" className="h-auto p-4 flex flex-col items-center">
                <FileText className="w-6 h-6 mb-2" />
                <span>Generate Report</span>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Access Restrictions Notice */}
        <Card className="border-orange-200 bg-orange-50">
          <CardHeader>
            <CardTitle className="text-orange-800">Access Restrictions</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-orange-700 text-sm">
              As a Support Admin, you can handle disputes, send notifications, and view user information for support purposes. 
              You cannot access financial data, modify property listings, or change system settings. 
              Contact a Super Admin for assistance with operations outside your scope.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};