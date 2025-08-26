import { useState } from 'react';
import { VendorLayout } from '@/components/VendorLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Users, 
  Search, 
  Filter, 
  Plus,
  UserPlus,
  Mail,
  Phone,
  MessageSquare,
  Calendar,
  TrendingUp,
  Star
} from 'lucide-react';

export default function VendorCRM() {
  const [searchQuery, setSearchQuery] = useState('');

  const stats = [
    { title: 'Total Customers', value: '1,248', change: '+12%', icon: Users, color: 'text-blue-600' },
    { title: 'Active Leads', value: '89', change: '+5%', icon: TrendingUp, color: 'text-green-600' },
    { title: 'This Month', value: '156', change: '+18%', icon: Calendar, color: 'text-purple-600' },
    { title: 'Avg Rating', value: '4.8', change: '+0.2', icon: Star, color: 'text-yellow-600' }
  ];

  return (
    <VendorLayout
      title="Customer Relations"
      description="Manage customer relationships and communications"
      actions={
        <>
          <Button variant="outline" size="sm">
            <Filter className="w-4 h-4 mr-2" />
            Filter
          </Button>
          <Button>
            <UserPlus className="w-4 h-4 mr-2" />
            Add Contact
          </Button>
        </>
      }
      headerContent={
        <div className="flex items-center gap-4 mt-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input
              placeholder="Search customers..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
      }
    >
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                  <p className="text-2xl font-bold">{stat.value}</p>
                  <p className={`text-sm ${stat.color}`}>{stat.change} vs last month</p>
                </div>
                <stat.icon className={`w-8 h-8 ${stat.color}`} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Customer List Placeholder */}
      <Card>
        <CardHeader>
          <CardTitle>Customer Database</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12">
            <Users className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">CRM System Coming Soon</h3>
            <p className="text-muted-foreground mb-6">
              Advanced customer relationship management tools are being developed. You'll be able to track customer interactions, manage leads, and analyze customer data.
            </p>
            <div className="flex justify-center gap-4">
              <Button variant="outline">
                <Mail className="w-4 h-4 mr-2" />
                Email Templates
              </Button>
              <Button variant="outline">
                <MessageSquare className="w-4 h-4 mr-2" />
                Communication Log
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </VendorLayout>
  );
}