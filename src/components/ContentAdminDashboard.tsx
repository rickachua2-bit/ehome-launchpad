import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { usePermissions } from '@/hooks/usePermissions';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  FileText, 
  Edit, 
  Plus, 
  TrendingUp, 
  Image, 
  Shield,
  Eye,
  Settings
} from 'lucide-react';

export const ContentAdminDashboard = () => {
  const { isContentAdmin, getAccessibleModules } = usePermissions();
  const accessibleModules = getAccessibleModules();

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Content Admin Dashboard</h1>
            <p className="text-muted-foreground">Manage blog posts, FAQs, marketing content, and site content</p>
          </div>
          <Badge className="bg-purple-500 text-white">
            <Shield className="w-3 h-3 mr-1" />
            Content Admin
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
                  <div className="w-2 h-2 rounded-full bg-purple-500 mr-2" />
                  <span className="capitalize text-sm">{module.replace('_', ' ')}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Content Management Modules */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Blog Posts */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Blog Posts
              </CardTitle>
              <CardDescription>Create and manage blog content</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <Button className="w-full justify-start" variant="outline">
                  <Plus className="w-4 h-4 mr-2" />
                  Create New Post
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <Eye className="w-4 h-4 mr-2" />
                  View All Posts
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <Edit className="w-4 h-4 mr-2" />
                  Edit Drafts
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* FAQs */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                FAQs
              </CardTitle>
              <CardDescription>Manage frequently asked questions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <Button className="w-full justify-start" variant="outline">
                  <Plus className="w-4 h-4 mr-2" />
                  Add New FAQ
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <Eye className="w-4 h-4 mr-2" />
                  View All FAQs
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <Edit className="w-4 h-4 mr-2" />
                  Edit Categories
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Marketing Content */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Marketing
              </CardTitle>
              <CardDescription>Manage promotional and marketing content</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <Button className="w-full justify-start" variant="outline">
                  <Plus className="w-4 h-4 mr-2" />
                  Create Campaign
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <Eye className="w-4 h-4 mr-2" />
                  View Campaigns
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <Settings className="w-4 h-4 mr-2" />
                  Manage Banners
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Media Library */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Image className="w-5 h-5" />
                Media Library
              </CardTitle>
              <CardDescription>Manage images, videos, and media assets</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <Button className="w-full justify-start" variant="outline">
                  <Plus className="w-4 h-4 mr-2" />
                  Upload Media
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <Eye className="w-4 h-4 mr-2" />
                  Browse Library
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <Settings className="w-4 h-4 mr-2" />
                  Organize Assets
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Page Content */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Site Pages
              </CardTitle>
              <CardDescription>Edit static page content and layouts</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <Button className="w-full justify-start" variant="outline">
                  <Edit className="w-4 h-4 mr-2" />
                  Edit Homepage
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <Edit className="w-4 h-4 mr-2" />
                  Edit About Page
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <Settings className="w-4 h-4 mr-2" />
                  Manage Layouts
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Analytics */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Content Analytics
              </CardTitle>
              <CardDescription>View content performance metrics</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <Button className="w-full justify-start" variant="outline">
                  <Eye className="w-4 h-4 mr-2" />
                  Page Views
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <TrendingUp className="w-4 h-4 mr-2" />
                  Engagement Metrics
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <FileText className="w-4 h-4 mr-2" />
                  Content Reports
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Content Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common content management tasks</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <Button variant="outline" className="h-auto p-4 flex flex-col items-center">
                <Plus className="w-6 h-6 mb-2" />
                <span>New Article</span>
              </Button>
              <Button variant="outline" className="h-auto p-4 flex flex-col items-center">
                <Edit className="w-6 h-6 mb-2" />
                <span>Edit Draft</span>
              </Button>
              <Button variant="outline" className="h-auto p-4 flex flex-col items-center">
                <Image className="w-6 h-6 mb-2" />
                <span>Upload Image</span>
              </Button>
              <Button variant="outline" className="h-auto p-4 flex flex-col items-center">
                <TrendingUp className="w-6 h-6 mb-2" />
                <span>Check Analytics</span>
              </Button>
              <Button variant="outline" className="h-auto p-4 flex flex-col items-center">
                <Settings className="w-6 h-6 mb-2" />
                <span>SEO Settings</span>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Access Restrictions Notice */}
        <Card className="border-purple-200 bg-purple-50">
          <CardHeader>
            <CardTitle className="text-purple-800">Access Restrictions</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-purple-700 text-sm">
              As a Content Admin, you have full access to manage website content, blog posts, FAQs, and marketing materials. 
              You cannot access user data, financial information, property listings, or system settings. 
              Contact a Super Admin for assistance with operations outside content management.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};