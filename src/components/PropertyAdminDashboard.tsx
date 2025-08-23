import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { usePermissions } from '@/hooks/usePermissions';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Home, 
  Users, 
  Building, 
  MapPin, 
  CheckCircle, 
  Shield,
  Eye,
  Settings,
  UserCheck
} from 'lucide-react';

export const PropertyAdminDashboard = () => {
  const { isPropertyAdmin, getAccessibleModules } = usePermissions();
  const accessibleModules = getAccessibleModules();

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Property Admin Dashboard</h1>
            <p className="text-muted-foreground">Manage properties, agents, developers, and inspections</p>
          </div>
          <Badge className="bg-blue-500 text-white">
            <Shield className="w-3 h-3 mr-1" />
            Property Admin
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
                  <div className="w-2 h-2 rounded-full bg-blue-500 mr-2" />
                  <span className="capitalize text-sm">{module.replace('_', ' ')}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Property Management Modules */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Property Listings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Home className="w-5 h-5" />
                Properties
              </CardTitle>
              <CardDescription>Review and manage property listings</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <Button className="w-full justify-start" variant="outline">
                  <Eye className="w-4 h-4 mr-2" />
                  View All Properties
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Approve/Reject Listings
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <Settings className="w-4 h-4 mr-2" />
                  Update Status
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Agent Management */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                Agents
              </CardTitle>
              <CardDescription>Manage real estate agents and their listings</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <Button className="w-full justify-start" variant="outline">
                  <Eye className="w-4 h-4 mr-2" />
                  View Agents
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <UserCheck className="w-4 h-4 mr-2" />
                  Verify Agents
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <Settings className="w-4 h-4 mr-2" />
                  Manage Profiles
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Developer Management */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building className="w-5 h-5" />
                Developers
              </CardTitle>
              <CardDescription>Oversee property developers and projects</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <Button className="w-full justify-start" variant="outline">
                  <Eye className="w-4 h-4 mr-2" />
                  View Developers
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <UserCheck className="w-4 h-4 mr-2" />
                  Verify Projects
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <Settings className="w-4 h-4 mr-2" />
                  Manage Profiles
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Inspections */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5" />
                Inspections
              </CardTitle>
              <CardDescription>Monitor and manage property inspections</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <Button className="w-full justify-start" variant="outline">
                  <Eye className="w-4 h-4 mr-2" />
                  View Inspections
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <Settings className="w-4 h-4 mr-2" />
                  Schedule Inspections
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Marketplace */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="w-5 h-5" />
                Marketplace
              </CardTitle>
              <CardDescription>Manage marketplace listings and products</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <Button className="w-full justify-start" variant="outline">
                  <Eye className="w-4 h-4 mr-2" />
                  View Marketplace
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <Settings className="w-4 h-4 mr-2" />
                  Moderate Listings
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Analytics */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5" />
                Analytics
              </CardTitle>
              <CardDescription>Property performance and market insights</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <Button className="w-full justify-start" variant="outline">
                  <Eye className="w-4 h-4 mr-2" />
                  Property Reports
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <MapPin className="w-4 h-4 mr-2" />
                  Market Analysis
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Access Restrictions Notice */}
        <Card className="border-blue-200 bg-blue-50">
          <CardHeader>
            <CardTitle className="text-blue-800">Access Restrictions</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-blue-700 text-sm">
              As a Property Admin, you can manage properties, agents, developers, and inspections. 
              You cannot access financial data, commission settings, or user payment information. 
              Contact a Super Admin for assistance with financial or system-wide operations.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};