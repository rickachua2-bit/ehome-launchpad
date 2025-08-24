import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { 
  AlertTriangle, 
  Eye, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Flag,
  Search,
  Download,
  RefreshCw,
  Shield,
  FileText,
  User,
  Calendar,
  MessageSquare
} from 'lucide-react';

interface FraudAlert {
  id: string;
  legal_request_id: string;
  alert_type: string;
  severity_level: string;
  fraud_category: string;
  description: string;
  status: string;
  created_at: string;
  reviewed_at?: string;
  resolution_notes?: string;
  action_taken?: string;
  email_sent: boolean;
  sms_sent: boolean;
  in_app_notification_sent: boolean;
  legal_request?: {
    id: string;
    request_reference: string;
    service_type: string;
    document_type: string;
    pricing_tier: string;
    pricing_amount: number;
    user_id: string;
    created_at: string;
  };
  user_profile?: {
    full_name: string;
    email: string;
  };
}

export function AdminFraudAlertsDashboard() {
  const [alerts, setAlerts] = useState<FraudAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedAlert, setSelectedAlert] = useState<FraudAlert | null>(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [actionTaken, setActionTaken] = useState('');
  const { toast } = useToast();

  useEffect(() => {
    fetchFraudAlerts();
    
    // Set up real-time subscription for new fraud alerts
    const subscription = supabase
      .channel('fraud_alerts_updates')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'fraud_alerts'
        },
        () => {
          fetchFraudAlerts();
          // Show immediate notification
          toast({
            title: "🚨 New Fraud Alert",
            description: "A new fraudulent document has been detected and flagged",
            variant: "destructive"
          });
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const fetchFraudAlerts = async () => {
    try {
      setLoading(true);
      
      // Fetch fraud alerts with related legal request data
      const { data: alertsData, error } = await supabase
        .from('fraud_alerts')
        .select(`
          *,
          legal_request:legal_request_id(*)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Fetch user profiles for each alert
      const alertsWithProfiles = await Promise.all(
        (alertsData || []).map(async (alert) => {
          if (alert.legal_request?.user_id) {
            const { data: profile } = await supabase
              .from('profiles')
              .select('user_id, full_name, phone')
              .eq('user_id', alert.legal_request.user_id)
              .maybeSingle();
            
            return {
              ...alert,
              user_profile: profile ? {
                full_name: profile.full_name || 'Unknown',
                email: profile.phone || 'Unknown' // Using phone as placeholder for email
              } : null
            };
          }
          return {
            ...alert,
            user_profile: null
          };
        })
      );

      setAlerts(alertsWithProfiles);
    } catch (error: any) {
      console.error('Error fetching fraud alerts:', error);
      toast({
        title: "Error",
        description: "Failed to fetch fraud alerts",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const updateAlertStatus = async (alertId: string, newStatus: string) => {
    try {
      const updateData: any = {
        status: newStatus,
        reviewed_at: new Date().toISOString(),
        reviewed_by: (await supabase.auth.getUser()).data.user?.id
      };

      if (resolutionNotes) {
        updateData.resolution_notes = resolutionNotes;
      }

      if (actionTaken) {
        updateData.action_taken = actionTaken;
      }

      const { error } = await supabase
        .from('fraud_alerts')
        .update(updateData)
        .eq('id', alertId);

      if (error) throw error;

      toast({
        title: "Success",
        description: `Fraud alert marked as ${newStatus}`,
      });

      fetchFraudAlerts();
      setSelectedAlert(null);
      setResolutionNotes('');
      setActionTaken('');
    } catch (error: any) {
      console.error('Error updating alert:', error);
      toast({
        title: "Error",
        description: "Failed to update fraud alert",
        variant: "destructive"
      });
    }
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      open: 'destructive',
      under_review: 'default',
      escalated: 'secondary',
      resolved: 'default',
      dismissed: 'outline'
    } as const;

    return (
      <Badge variant={variants[status as keyof typeof variants] || 'outline'}>
        {status.replace('_', ' ').toUpperCase()}
      </Badge>
    );
  };

  const getSeverityBadge = (severity: string) => {
    const variants = {
      low: 'outline',
      medium: 'secondary',
      high: 'default',
      critical: 'destructive'
    } as const;

    return (
      <Badge variant={variants[severity as keyof typeof variants] || 'outline'}>
        {severity.toUpperCase()}
      </Badge>
    );
  };

  const filteredAlerts = alerts.filter(alert => {
    const matchesStatus = statusFilter === 'all' || alert.status === statusFilter;
    const matchesSearch = 
      alert.legal_request?.request_reference?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      alert.user_profile?.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      alert.fraud_category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      alert.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesStatus && matchesSearch;
  });

  const exportToCSV = () => {
    const csvData = filteredAlerts.map(alert => ({
      'Alert ID': alert.id,
      'Request Reference': alert.legal_request?.request_reference || '',
      'User Name': alert.user_profile?.full_name || 'Unknown',
      'User Email': alert.user_profile?.email || 'Unknown',
      'Service Type': alert.legal_request?.service_type || '',
      'Document Type': alert.legal_request?.document_type || '',
      'Fraud Category': alert.fraud_category,
      'Severity': alert.severity_level,
      'Status': alert.status,
      'Description': alert.description,
      'Date Flagged': new Date(alert.created_at).toLocaleDateString(),
      'Action Taken': alert.action_taken || 'None',
      'Resolution Notes': alert.resolution_notes || ''
    }));

    const csvContent = [
      Object.keys(csvData[0] || {}).join(','),
      ...csvData.map(row => Object.values(row).map(value => `"${value}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `fraud_alerts_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    window.URL.revokeObjectURL(url);

    toast({
      title: "Export Complete",
      description: "Fraud alerts report has been exported to CSV",
    });
  };

  // Metrics calculations
  const totalAlerts = alerts.length;
  const openAlerts = alerts.filter(a => a.status === 'open').length;
  const resolvedAlerts = alerts.filter(a => a.status === 'resolved').length;
  const criticalAlerts = alerts.filter(a => a.severity_level === 'critical').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-foreground">Fraud Alerts Dashboard</h2>
          <p className="text-muted-foreground">Monitor and manage fraudulent document detections</p>
        </div>
        <div className="flex items-center gap-4">
          <Button onClick={fetchFraudAlerts} variant="outline" className="gap-2">
            <RefreshCw className="h-4 w-4" />
            Refresh
          </Button>
          <Button onClick={exportToCSV} variant="outline" className="gap-2">
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
        </div>
      </div>

      {/* Alert Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="card-elevated">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Alerts</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalAlerts}</div>
            <p className="text-xs text-muted-foreground">All fraud alerts</p>
          </CardContent>
        </Card>

        <Card className="card-elevated">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Open Alerts</CardTitle>
            <Flag className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{openAlerts}</div>
            <p className="text-xs text-muted-foreground">Requiring attention</p>
          </CardContent>
        </Card>

        <Card className="card-elevated">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Resolved</CardTitle>
            <CheckCircle className="h-4 w-4 text-success" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-success">{resolvedAlerts}</div>
            <p className="text-xs text-muted-foreground">Cases closed</p>
          </CardContent>
        </Card>

        <Card className="card-elevated">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Critical</CardTitle>
            <Shield className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{criticalAlerts}</div>
            <p className="text-xs text-muted-foreground">High priority</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <Card className="card-elevated">
        <CardHeader>
          <CardTitle>Fraud Alerts Management</CardTitle>
          <div className="flex items-center gap-4 mt-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search alerts..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="open">Open</SelectItem>
                <SelectItem value="under_review">Under Review</SelectItem>
                <SelectItem value="escalated">Escalated</SelectItem>
                <SelectItem value="resolved">Resolved</SelectItem>
                <SelectItem value="dismissed">Dismissed</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Alert</TableHead>
                <TableHead>User</TableHead>
                <TableHead>Document</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Severity</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8">
                    Loading fraud alerts...
                  </TableCell>
                </TableRow>
              ) : filteredAlerts.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                    No fraud alerts found
                  </TableCell>
                </TableRow>
              ) : (
                filteredAlerts.map((alert) => (
                  <TableRow key={alert.id}>
                    <TableCell>
                      <div className="font-medium">
                        {alert.legal_request?.request_reference || alert.id.slice(0, 8)}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {alert.legal_request?.service_type}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">
                        {alert.user_profile?.full_name || 'Unknown User'}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {alert.user_profile?.email}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {alert.legal_request?.document_type}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">
                        {alert.fraud_category.replace('_', ' ')}
                      </Badge>
                    </TableCell>
                    <TableCell>{getSeverityBadge(alert.severity_level)}</TableCell>
                    <TableCell>{getStatusBadge(alert.status)}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {new Date(alert.created_at).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedAlert(alert)}
                          >
                            <Eye className="h-4 w-4 mr-1" />
                            Review
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                          <DialogHeader>
                            <DialogTitle>Fraud Alert Details</DialogTitle>
                          </DialogHeader>
                          
                          {selectedAlert && (
                            <div className="space-y-6">
                              {/* Alert Information */}
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <Label className="text-sm font-medium">Alert ID</Label>
                                  <p className="text-sm">{selectedAlert.id}</p>
                                </div>
                                <div>
                                  <Label className="text-sm font-medium">Request Reference</Label>
                                  <p className="text-sm">{selectedAlert.legal_request?.request_reference}</p>
                                </div>
                                <div>
                                  <Label className="text-sm font-medium">User</Label>
                                  <p className="text-sm">{selectedAlert.user_profile?.full_name}</p>
                                </div>
                                <div>
                                  <Label className="text-sm font-medium">Email</Label>
                                  <p className="text-sm">{selectedAlert.user_profile?.email}</p>
                                </div>
                                <div>
                                  <Label className="text-sm font-medium">Service Type</Label>
                                  <p className="text-sm">{selectedAlert.legal_request?.service_type}</p>
                                </div>
                                <div>
                                  <Label className="text-sm font-medium">Document Type</Label>
                                  <p className="text-sm">{selectedAlert.legal_request?.document_type}</p>
                                </div>
                              </div>

                              {/* Fraud Details */}
                              <div>
                                <Label className="text-sm font-medium">Fraud Description</Label>
                                <Alert>
                                  <AlertTriangle className="h-4 w-4" />
                                  <AlertDescription>{selectedAlert.description}</AlertDescription>
                                </Alert>
                              </div>

                              {/* Status & Actions */}
                              <div className="space-y-4">
                                <div>
                                  <Label>Resolution Notes</Label>
                                  <Textarea
                                    value={resolutionNotes}
                                    onChange={(e) => setResolutionNotes(e.target.value)}
                                    placeholder="Add notes about the investigation and resolution..."
                                    rows={3}
                                  />
                                </div>

                                <div>
                                  <Label>Action Taken</Label>
                                  <Select value={actionTaken} onValueChange={setActionTaken}>
                                    <SelectTrigger>
                                      <SelectValue placeholder="Select action taken" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="refund_issued">Refund Issued</SelectItem>
                                      <SelectItem value="user_warned">User Warned</SelectItem>
                                      <SelectItem value="account_suspended">Account Suspended</SelectItem>
                                      <SelectItem value="reported_to_authorities">Reported to Authorities</SelectItem>
                                      <SelectItem value="false_positive">False Positive</SelectItem>
                                      <SelectItem value="under_investigation">Under Investigation</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>

                                <div className="flex gap-2">
                                  {selectedAlert.status === 'open' && (
                                    <Button
                                      onClick={() => updateAlertStatus(selectedAlert.id, 'under_review')}
                                      className="bg-warning text-warning-foreground"
                                    >
                                      <Eye className="h-4 w-4 mr-2" />
                                      Start Review
                                    </Button>
                                  )}
                                  
                                  {(selectedAlert.status === 'open' || selectedAlert.status === 'under_review') && (
                                    <>
                                      <Button
                                        onClick={() => updateAlertStatus(selectedAlert.id, 'escalated')}
                                        variant="secondary"
                                      >
                                        <AlertTriangle className="h-4 w-4 mr-2" />
                                        Escalate
                                      </Button>
                                      <Button
                                        onClick={() => updateAlertStatus(selectedAlert.id, 'resolved')}
                                        className="bg-success text-success-foreground"
                                      >
                                        <CheckCircle className="h-4 w-4 mr-2" />
                                        Resolve
                                      </Button>
                                      <Button
                                        onClick={() => updateAlertStatus(selectedAlert.id, 'dismissed')}
                                        variant="outline"
                                      >
                                        <XCircle className="h-4 w-4 mr-2" />
                                        Dismiss
                                      </Button>
                                    </>
                                  )}
                                </div>
                              </div>

                              {/* Notification Status */}
                              <div className="border-t pt-4">
                                <Label className="text-sm font-medium">Notification Status</Label>
                                <div className="flex gap-4 mt-2">
                                  <div className="flex items-center gap-2">
                                    <div className={`w-2 h-2 rounded-full ${selectedAlert.email_sent ? 'bg-green-500' : 'bg-gray-300'}`} />
                                    <span className="text-sm">Email {selectedAlert.email_sent ? 'Sent' : 'Pending'}</span>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <div className={`w-2 h-2 rounded-full ${selectedAlert.in_app_notification_sent ? 'bg-green-500' : 'bg-gray-300'}`} />
                                    <span className="text-sm">In-App {selectedAlert.in_app_notification_sent ? 'Sent' : 'Pending'}</span>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <div className={`w-2 h-2 rounded-full ${selectedAlert.sms_sent ? 'bg-green-500' : 'bg-gray-300'}`} />
                                    <span className="text-sm">SMS {selectedAlert.sms_sent ? 'Sent' : 'Pending'}</span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          )}
                        </DialogContent>
                      </Dialog>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}