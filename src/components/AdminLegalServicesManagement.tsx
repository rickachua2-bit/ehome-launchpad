import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { 
  Scale, 
  FileText, 
  Eye, 
  Check, 
  X, 
  Upload, 
  Download, 
  Settings, 
  AlertCircle,
  Calendar,
  User,
  DollarSign,
  CheckCircle,
  XCircle,
  Clock,
  Search,
  AlertTriangle,
  Flag
} from 'lucide-react';

interface LegalRequest {
  id: string;
  user_id: string;
  service_type: string;
  pricing_tier: string;
  pricing_amount: number;
  document_type: string;
  documents_uploaded: string[];
  status: string;
  admin_remarks?: string;
  completed_document_url?: string;
  payment_status: string;
  request_reference: string;
  created_at: string;
  updated_at: string;
  profiles?: {
    full_name: string;
    email: string;
  } | null;
}

interface LegalSetting {
  id: string;
  setting_key: string;
  setting_value: string;
  description: string;
  is_active: boolean;
}

export const AdminLegalServicesManagement = () => {
  const navigate = useNavigate();
  const [requests, setRequests] = useState<LegalRequest[]>([]);
  const [settings, setSettings] = useState<LegalSetting[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState<LegalRequest | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [adminRemarks, setAdminRemarks] = useState('');
  const [completedDocumentFile, setCompletedDocumentFile] = useState<File | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    fetchRequests();
    fetchSettings();
  }, []);

  const fetchRequests = async () => {
    try {
      const { data, error } = await supabase
        .from('legal_services_requests')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setRequests(data || []);
    } catch (error: any) {
      console.error('Error fetching requests:', error);
      toast({
        title: "Fetch Error",
        description: "Failed to load legal service requests",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('legal_services_settings')
        .select('*')
        .order('setting_key');

      if (error) throw error;
      setSettings(data || []);
    } catch (error: any) {
      console.error('Error fetching settings:', error);
    }
  };

  const updateRequestStatus = async (requestId: string, newStatus: string) => {
    try {
      let updateData: any = {
        status: newStatus,
        admin_remarks: adminRemarks || null
      };

      // Upload completed document if provided
      if (completedDocumentFile && newStatus === 'completed') {
        const fileName = `legal-completed/${requestId}/${Date.now()}-${completedDocumentFile.name}`;
        const { error: uploadError } = await supabase.storage
          .from('documents')
          .upload(fileName, completedDocumentFile);

        if (uploadError) throw uploadError;
        updateData.completed_document_url = fileName;
      }

      // If marking as rejected with fraud indicators, create fraud alert
      if (newStatus === 'rejected' && adminRemarks) {
        const fraudKeywords = ['fraud', 'fake', 'forged', 'invalid', 'suspicious', 'tampered'];
        const containsFraudIndicators = fraudKeywords.some(keyword => 
          adminRemarks.toLowerCase().includes(keyword)
        );

        if (containsFraudIndicators) {
          // Create fraud alert
          const { data: fraudAlert, error: fraudError } = await supabase
            .rpc('create_fraud_alert', {
              _legal_request_id: requestId,
              _fraud_category: 'fraudulent_document',
              _description: adminRemarks,
              _flagged_by: (await supabase.auth.getUser()).data.user?.id
            });

          if (fraudError) {
            console.error('Error creating fraud alert:', fraudError);
          } else {
            toast({
              title: "Fraud Alert Created",
              description: "Document flagged as fraudulent. Alert notifications sent to administrators.",
              variant: "destructive"
            });
          }
        }
      }

      const { error } = await supabase
        .from('legal_services_requests')
        .update(updateData)
        .eq('id', requestId);

      if (error) throw error;

      toast({
        title: "Status Updated",
        description: `Request status updated to ${newStatus}`,
      });

      fetchRequests();
      setSelectedRequest(null);
      setAdminRemarks('');
      setCompletedDocumentFile(null);
    } catch (error: any) {
      console.error('Error updating status:', error);
      toast({
        title: "Update Failed",
        description: error.message || "Failed to update request status",
        variant: "destructive"
      });
    }
  };

  const updateSetting = async (settingId: string, newValue: string) => {
    try {
      const { error } = await supabase
        .from('legal_services_settings')
        .update({ setting_value: newValue })
        .eq('id', settingId);

      if (error) throw error;

      toast({
        title: "Setting Updated",
        description: "Legal services setting updated successfully",
      });

      fetchSettings();
    } catch (error: any) {
      console.error('Error updating setting:', error);
      toast({
        title: "Update Failed",
        description: "Failed to update setting",
        variant: "destructive"
      });
    }
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      pending: 'secondary',
      in_review: 'warning',
      completed: 'success',
      rejected: 'destructive'
    };
    
    const icons = {
      pending: Clock,
      in_review: Eye,
      completed: CheckCircle,
      rejected: XCircle
    };

    const Icon = icons[status as keyof typeof icons];
    
    return (
      <Badge variant={variants[status as keyof typeof variants] as any}>
        <Icon className="w-3 h-3 mr-1" />
        {status.replace('_', ' ').toUpperCase()}
      </Badge>
    );
  };

  const filteredRequests = requests.filter(request => {
    const matchesStatus = statusFilter === 'all' || request.status === statusFilter;
    const matchesSearch = searchQuery === '' || 
      request.request_reference.toLowerCase().includes(searchQuery.toLowerCase()) ||
      request.profiles?.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      request.document_type.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesStatus && matchesSearch;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading legal services...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Scale className="w-8 h-8 text-primary" />
          <div>
            <h1 className="text-2xl font-bold">Legal Services Management</h1>
            <p className="text-muted-foreground">Manage legal document requests and settings</p>
          </div>
        </div>
        <Button variant="outline" onClick={() => navigate('/admin/services/legal/fraud-alerts')}>
          <Flag className="h-4 w-4 mr-2" />
          Fraud Alerts
        </Button>
      </div>

      <Tabs defaultValue="requests" className="space-y-6">
        <TabsList>
          <TabsTrigger value="requests">Service Requests</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="requests" className="space-y-6">
          {/* Filters */}
          <Card>
            <CardContent className="p-4">
              <div className="flex gap-4 items-center">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      placeholder="Search by reference, customer, or document type..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="in_review">In Review</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Requests List */}
          <div className="grid gap-4">
            {filteredRequests.map((request) => (
              <Card key={request.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <FileText className="w-5 h-5 text-primary" />
                      <div>
                        <h3 className="font-semibold">#{request.request_reference}</h3>
                        <p className="text-sm text-muted-foreground">
                          {request.profiles?.full_name} • {new Date(request.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {getStatusBadge(request.status)}
                      <Badge variant="outline">
                        ₦{request.pricing_amount.toLocaleString()}
                      </Badge>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    <div>
                      <p className="text-xs text-muted-foreground">Service Type</p>
                      <p className="font-medium capitalize">{request.service_type.replace('_', ' ')}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Document Type</p>
                      <p className="font-medium">{request.document_type}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Tier</p>
                      <p className="font-medium capitalize">{request.pricing_tier}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Files</p>
                      <p className="font-medium">{request.documents_uploaded.length} documents</p>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => setSelectedRequest(request)}
                        >
                          <Eye className="w-4 h-4 mr-1" />
                          Review
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                        <DialogHeader>
                          <DialogTitle>Legal Service Request #{request.request_reference}</DialogTitle>
                        </DialogHeader>
                        
                        {selectedRequest && (
                          <div className="space-y-6">
                            {/* Request Details */}
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <Label>Customer</Label>
                                <p className="font-medium">{selectedRequest.profiles?.full_name}</p>
                                <p className="text-sm text-muted-foreground">{selectedRequest.profiles?.email}</p>
                              </div>
                              <div>
                                <Label>Service & Tier</Label>
                                <p className="font-medium capitalize">
                                  {selectedRequest.service_type.replace('_', ' ')} - {selectedRequest.pricing_tier}
                                </p>
                                <p className="text-sm text-muted-foreground">
                                  ₦{selectedRequest.pricing_amount.toLocaleString()}
                                </p>
                              </div>
                            </div>

                            {/* Documents */}
                            <div>
                              <Label>Uploaded Documents ({selectedRequest.documents_uploaded.length})</Label>
                              <div className="grid grid-cols-2 gap-2 mt-2">
                                {selectedRequest.documents_uploaded.map((doc, index) => (
                                  <Button
                                    key={index}
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                      const { data } = supabase.storage
                                        .from('documents')
                                        .getPublicUrl(doc);
                                      window.open(data.publicUrl, '_blank');
                                    }}
                                  >
                                    <Download className="w-4 h-4 mr-1" />
                                    Document {index + 1}
                                  </Button>
                                ))}
                              </div>
                            </div>

                            {/* Admin Actions */}
                            <div className="space-y-4">
                              <div>
                                <Label>Admin Remarks</Label>
                                <Textarea
                                  value={adminRemarks}
                                  onChange={(e) => setAdminRemarks(e.target.value)}
                                  placeholder="Add remarks about this request..."
                                  rows={3}
                                />
                              </div>

                              {selectedRequest.status !== 'completed' && (
                                <div>
                                  <Label>Upload Completed Document (for completion)</Label>
                                  <Input
                                    type="file"
                                    accept=".pdf"
                                    onChange={(e) => setCompletedDocumentFile(e.target.files?.[0] || null)}
                                  />
                                </div>
                              )}

                              <div className="flex gap-2">
                                {selectedRequest.status === 'pending' && (
                                  <Button
                                    onClick={() => updateRequestStatus(selectedRequest.id, 'in_review')}
                                    className="bg-primary"
                                  >
                                    <Eye className="w-4 h-4 mr-1" />
                                    Start Review
                                  </Button>
                                )}
                                
                                {(selectedRequest.status === 'in_review' || selectedRequest.status === 'pending') && (
                                  <>
                                    <Button
                                      onClick={() => updateRequestStatus(selectedRequest.id, 'completed')}
                                      disabled={!completedDocumentFile}
                                      className="bg-success text-success-foreground"
                                    >
                                      <Check className="w-4 h-4 mr-1" />
                                      Complete
                                    </Button>
                                    <Button
                                      onClick={() => updateRequestStatus(selectedRequest.id, 'rejected')}
                                      variant="destructive"
                                    >
                                      <X className="w-4 h-4 mr-1" />
                                      Reject
                                    </Button>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                        )}
                      </DialogContent>
                    </Dialog>
                  </div>
                </CardContent>
              </Card>
            ))}

            {filteredRequests.length === 0 && (
              <Card>
                <CardContent className="p-8 text-center">
                  <Scale className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Legal Requests</h3>
                  <p className="text-muted-foreground">
                    {statusFilter === 'all' ? 'No legal service requests found' : `No ${statusFilter} requests found`}
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="settings" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="w-5 h-5" />
                Legal Services Settings
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {settings.map((setting) => (
                  <div key={setting.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex-1">
                      <h4 className="font-medium">{setting.setting_key.replace('_', ' ').toUpperCase()}</h4>
                      <p className="text-sm text-muted-foreground">{setting.description}</p>
                    </div>
                    <div className="w-48">
                      {setting.setting_key.includes('enabled') ? (
                        <Select 
                          value={setting.setting_value} 
                          onValueChange={(value) => updateSetting(setting.id, value)}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="true">Enabled</SelectItem>
                            <SelectItem value="false">Disabled</SelectItem>
                          </SelectContent>
                        </Select>
                      ) : (
                        <Input
                          value={setting.setting_value}
                          onChange={(e) => updateSetting(setting.id, e.target.value)}
                          type={setting.setting_key.includes('price') || setting.setting_key.includes('amount') ? 'number' : 'text'}
                        />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};