import { useState } from 'react';
import { VendorLayout } from '@/components/VendorLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  MessageSquare, 
  Search, 
  Filter, 
  Plus,
  Send,
  Mail,
  Phone,
  User,
  Clock,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

export default function VendorMessages() {
  const [searchQuery, setSearchQuery] = useState('');

  const stats = [
    { title: 'Total Messages', value: '342', change: '+12', icon: MessageSquare, color: 'text-blue-600' },
    { title: 'Unread', value: '8', change: '+3', icon: AlertCircle, color: 'text-red-600' },
    { title: 'Today', value: '23', change: '+5', icon: Clock, color: 'text-green-600' },
    { title: 'Response Rate', value: '96%', change: '+2%', icon: CheckCircle2, color: 'text-purple-600' }
  ];

  return (
    <VendorLayout
      title="Messages & Communication"
      description="Communicate with customers and manage inquiries"
      actions={
        <>
          <Button variant="outline" size="sm">
            <Filter className="w-4 h-4 mr-2" />
            Filter
          </Button>
          <Button>
            <Send className="w-4 h-4 mr-2" />
            New Message
          </Button>
        </>
      }
      headerContent={
        <div className="flex items-center gap-4 mt-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input
              placeholder="Search messages..."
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
                  <p className={`text-sm ${stat.color}`}>{stat.change} vs yesterday</p>
                </div>
                <stat.icon className={`w-8 h-8 ${stat.color}`} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Messages Interface Placeholder */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Message List */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5" />
              Conversations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="p-3 border rounded-lg hover:bg-muted/50 cursor-pointer">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                      <User className="w-4 h-4 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm">Customer {i}</p>
                      <p className="text-xs text-muted-foreground truncate">
                        Last message preview...
                      </p>
                      <p className="text-xs text-muted-foreground">2 hours ago</p>
                    </div>
                    {i === 1 && <Badge variant="secondary" className="text-xs">New</Badge>}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Message Content */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Message Center</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-12">
              <MessageSquare className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">Message System Coming Soon</h3>
              <p className="text-muted-foreground mb-6">
                A comprehensive messaging system is being developed. You'll be able to communicate directly with customers, manage inquiries, and track conversation history.
              </p>
              <div className="flex justify-center gap-4">
                <Button variant="outline">
                  <Mail className="w-4 h-4 mr-2" />
                  Email Notifications
                </Button>
                <Button variant="outline">
                  <Phone className="w-4 h-4 mr-2" />
                  Call Integration
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </VendorLayout>
  );
}