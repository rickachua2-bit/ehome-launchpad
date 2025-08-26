import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { 
  AlertTriangle, 
  Search, 
  MessageSquare, 
  Clock, 
  CheckCircle2, 
  XCircle,
  RefreshCw,
  Upload,
  Eye,
  FileText,
  Calendar,
  User
} from 'lucide-react';
import { format } from 'date-fns';

interface Dispute {
  id: string;
  dispute_id: string;
  order_number: string;
  customer_name: string;
  dispute_type: string;
  status: string;
  amount: number;
  description: string;
  created_at: string;
  updated_at: string;
  resolution_notes: string | null;
  evidence_files: string[];
}

export default function VendorDisputes() {
  const [disputes, setDisputes] = useState<Dispute[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    // Simulate loading disputes
    setTimeout(() => {
      setDisputes([]);
      setLoading(false);
    }, 1000);
  }, []);

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'open': return 'bg-red-100 text-red-800';
      case 'in_progress': return 'bg-yellow-100 text-yellow-800';
      case 'resolved': return 'bg-green-100 text-green-800';
      case 'escalated': return 'bg-purple-100 text-purple-800';
      case 'closed': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'open': return AlertTriangle;
      case 'in_progress': return Clock;
      case 'resolved': return CheckCircle2;
      case 'escalated': return AlertTriangle;
      case 'closed': return XCircle;
      default: return Clock;
    }
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-muted rounded w-1/3"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-24 bg-muted rounded-xl"></div>
            ))}
          </div>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-40 bg-muted rounded-xl"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-foreground">Disputes & Resolution</h1>
          <p className="text-muted-foreground">
            Manage customer disputes and resolution processes ({disputes.length} total disputes)
          </p>
        </div>
        
        <div className="flex gap-3">
          <Button variant="outline">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          <Button variant="outline">
            <FileText className="w-4 h-4 mr-2" />
            Guidelines
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Open Disputes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <span className="text-3xl font-bold text-red-600">0</span>
              <AlertTriangle className="w-5 h-5 text-red-600" />
            </div>
            <p className="text-xs text-muted-foreground mt-1">Requiring attention</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">In Progress</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <span className="text-3xl font-bold text-yellow-600">0</span>
              <Clock className="w-5 h-5 text-yellow-600" />
            </div>
            <p className="text-xs text-muted-foreground mt-1">Being resolved</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Resolved</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <span className="text-3xl font-bold text-green-600">0</span>
              <CheckCircle2 className="w-5 h-5 text-green-600" />
            </div>
            <p className="text-xs text-muted-foreground mt-1">Successfully closed</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Resolution Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <span className="text-3xl font-bold">0%</span>
              <CheckCircle2 className="w-5 h-5 text-success" />
            </div>
            <p className="text-xs text-muted-foreground mt-1">Average resolution time</p>
          </CardContent>
        </Card>
      </div>

      {/* Dispute Resolution Guidelines */}
      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-primary mt-0.5" />
            <div>
              <h3 className="font-medium text-primary">Dispute Resolution Process</h3>
              <p className="text-sm text-muted-foreground mt-1">
                When a dispute is raised, you have 48 hours to respond with evidence and resolution plan. 
                Quick and professional responses help maintain your seller rating.
              </p>
              <div className="flex flex-wrap gap-4 mt-3 text-xs">
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  48h response time
                </span>
                <span className="flex items-center gap-1">
                  <Upload className="w-3 h-3" />
                  Upload evidence
                </span>
                <span className="flex items-center gap-1">
                  <MessageSquare className="w-3 h-3" />
                  Communicate respectfully
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  placeholder="Search disputes by order number or customer..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex gap-2">
              {['all', 'open', 'in_progress', 'resolved', 'escalated'].map(status => (
                <Button
                  key={status}
                  variant={filterStatus === status ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setFilterStatus(status)}
                >
                  {status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Disputes List */}
      {disputes.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <CheckCircle2 className="w-16 h-16 text-success mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">No disputes</h3>
            <p className="text-muted-foreground mb-6">
              Great news! You currently have no disputes. Keep providing excellent service to maintain this record.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <div className="text-center p-4 bg-secondary/50 rounded-lg">
                <CheckCircle2 className="w-8 h-8 text-success mx-auto mb-2" />
                <p className="text-sm font-medium">Quality Service</p>
                <p className="text-xs text-muted-foreground">Maintain high standards</p>
              </div>
              <div className="text-center p-4 bg-secondary/50 rounded-lg">
                <MessageSquare className="w-8 h-8 text-primary mx-auto mb-2" />
                <p className="text-sm font-medium">Clear Communication</p>
                <p className="text-xs text-muted-foreground">Keep customers informed</p>
              </div>
              <div className="text-center p-4 bg-secondary/50 rounded-lg">
                <Clock className="w-8 h-8 text-warning mx-auto mb-2" />
                <p className="text-sm font-medium">Timely Delivery</p>
                <p className="text-xs text-muted-foreground">Meet promised timelines</p>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {disputes.map((dispute) => {
            const StatusIcon = getStatusIcon(dispute.status);
            
            return (
              <Card key={dispute.id} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-red-50 rounded-lg">
                        <AlertTriangle className="w-5 h-5 text-red-600" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">#{dispute.dispute_id}</CardTitle>
                        <p className="text-sm text-muted-foreground">
                          Order: {dispute.order_number} • {format(new Date(dispute.created_at), 'MMM dd, yyyy')}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <Badge className={getStatusColor(dispute.status)}>
                        <StatusIcon className="w-3 h-3 mr-1" />
                        {dispute.status.replace('_', ' ')}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-medium text-foreground">Customer</p>
                      <p className="text-sm text-muted-foreground">{dispute.customer_name}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">Dispute Type</p>
                      <p className="text-sm text-muted-foreground">{dispute.dispute_type}</p>
                    </div>
                  </div>
                  
                  <div>
                    <p className="text-sm font-medium text-foreground mb-2">Description</p>
                    <p className="text-sm text-muted-foreground bg-secondary/50 p-3 rounded-lg">
                      {dispute.description}
                    </p>
                  </div>
                  
                  <div className="flex flex-col sm:flex-row gap-2 pt-2">
                    <Button variant="outline" size="sm">
                      <Eye className="w-4 h-4 mr-2" />
                      View Details
                    </Button>
                    <Button variant="outline" size="sm">
                      <MessageSquare className="w-4 h-4 mr-2" />
                      Respond
                    </Button>
                    <Button variant="outline" size="sm">
                      <Upload className="w-4 h-4 mr-2" />
                      Upload Evidence
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}