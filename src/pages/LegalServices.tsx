import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { LegalServicesHub } from '@/components/LegalServicesHub';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { 
  Scale, 
  FileText, 
  Shield, 
  Eye, 
  Download, 
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Calendar,
  DollarSign
} from 'lucide-react';

interface UserLegalRequest {
  id: string;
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
}

const LegalServices = () => {
  const [userRequests, setUserRequests] = useState<UserLegalRequest[]>([]);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (user) {
      fetchUserRequests();
    }
  }, [user]);

  const fetchUserRequests = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('legal_services_requests')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setUserRequests(data || []);
    } catch (error: any) {
      console.error('Error fetching user requests:', error);
      toast({
        title: "Fetch Error",
        description: "Failed to load your legal service requests",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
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

  const getStatusColor = (status: string) => {
    const colors = {
      pending: 'border-l-yellow-500',
      in_review: 'border-l-blue-500',
      completed: 'border-l-green-500', 
      rejected: 'border-l-red-500'
    };
    return colors[status as keyof typeof colors] || 'border-l-gray-500';
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="container mx-auto px-4 py-8">
        <Tabs defaultValue="new-request" className="space-y-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <Scale className="w-8 h-8 text-primary" />
              <div>
                <h1 className="text-3xl font-bold">Legal Services</h1>
                <p className="text-muted-foreground">Professional document preparation and verification</p>
              </div>
            </div>
            
            {user && (
              <TabsList>
                <TabsTrigger value="new-request">New Request</TabsTrigger>
                <TabsTrigger value="my-requests">My Requests</TabsTrigger>
              </TabsList>
            )}
          </div>

          <TabsContent value="new-request">
            <LegalServicesHub />
          </TabsContent>

          {user && (
            <TabsContent value="my-requests" className="space-y-6">
              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Total Requests</p>
                        <p className="text-2xl font-bold">{userRequests.length}</p>
                      </div>
                      <FileText className="w-8 h-8 text-primary" />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Completed</p>
                        <p className="text-2xl font-bold text-success">
                          {userRequests.filter(r => r.status === 'completed').length}
                        </p>
                      </div>
                      <CheckCircle className="w-8 h-8 text-success" />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Pending</p>
                        <p className="text-2xl font-bold text-warning">
                          {userRequests.filter(r => r.status === 'pending' || r.status === 'in_review').length}
                        </p>
                      </div>
                      <Clock className="w-8 h-8 text-warning" />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Total Spent</p>
                        <p className="text-2xl font-bold text-primary">
                          ₦{userRequests
                            .filter(r => r.payment_status === 'paid')
                            .reduce((sum, r) => sum + r.pricing_amount, 0)
                            .toLocaleString()}
                        </p>
                      </div>
                      <DollarSign className="w-8 h-8 text-primary" />
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Requests List */}
              <div className="space-y-4">
                {loading ? (
                  <Card>
                    <CardContent className="p-8 text-center">
                      <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
                      <p className="text-muted-foreground">Loading your requests...</p>
                    </CardContent>
                  </Card>
                ) : userRequests.length === 0 ? (
                  <Card>
                    <CardContent className="p-8 text-center">
                      <Scale className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                      <h3 className="text-lg font-semibold mb-2">No Legal Requests Yet</h3>
                      <p className="text-muted-foreground mb-4">
                        You haven't submitted any legal service requests yet.
                      </p>
                      <Button onClick={() => window.location.hash = '#new-request'}>
                        Create Your First Request
                      </Button>
                    </CardContent>
                  </Card>
                ) : (
                  userRequests.map((request) => (
                    <Card key={request.id} className={`border-l-4 ${getStatusColor(request.status)} hover:shadow-md transition-shadow`}>
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <div>
                              <h3 className="font-semibold text-lg">#{request.request_reference}</h3>
                              <p className="text-sm text-muted-foreground">
                                {new Date(request.created_at).toLocaleDateString('en-US', {
                                  year: 'numeric',
                                  month: 'long', 
                                  day: 'numeric'
                                })}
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

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                          <div>
                            <p className="text-xs text-muted-foreground uppercase tracking-wide">Service Type</p>
                            <p className="font-medium capitalize">
                              {request.service_type.replace('_', ' ')}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground uppercase tracking-wide">Document Type</p>
                            <p className="font-medium">{request.document_type}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground uppercase tracking-wide">Tier</p>
                            <p className="font-medium capitalize">{request.pricing_tier}</p>
                          </div>
                        </div>

                        {request.admin_remarks && (
                          <div className="mb-4 p-3 bg-muted rounded-lg">
                            <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Admin Remarks</p>
                            <p className="text-sm">{request.admin_remarks}</p>
                          </div>
                        )}

                        <div className="flex gap-2">
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button variant="outline" size="sm">
                                <Eye className="w-4 h-4 mr-1" />
                                View Details
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-2xl">
                              <DialogHeader>
                                <DialogTitle>Request Details - #{request.request_reference}</DialogTitle>
                              </DialogHeader>
                              
                              <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                  <div>
                                    <p className="text-sm text-muted-foreground">Service Type</p>
                                    <p className="font-medium capitalize">{request.service_type.replace('_', ' ')}</p>
                                  </div>
                                  <div>
                                    <p className="text-sm text-muted-foreground">Status</p>
                                    {getStatusBadge(request.status)}
                                  </div>
                                  <div>
                                    <p className="text-sm text-muted-foreground">Document Type</p>
                                    <p className="font-medium">{request.document_type}</p>
                                  </div>
                                  <div>
                                    <p className="text-sm text-muted-foreground">Pricing Tier</p>
                                    <p className="font-medium capitalize">{request.pricing_tier}</p>
                                  </div>
                                </div>

                                <div>
                                  <p className="text-sm text-muted-foreground mb-2">Uploaded Documents</p>
                                  <div className="space-y-2">
                                    {request.documents_uploaded.map((doc, index) => (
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

                                {request.completed_document_url && (
                                  <div>
                                    <p className="text-sm text-muted-foreground mb-2">Completed Document</p>
                                    <Button
                                      onClick={() => {
                                        const { data } = supabase.storage
                                          .from('documents')
                                          .getPublicUrl(request.completed_document_url!);
                                        window.open(data.publicUrl, '_blank');
                                      }}
                                      className="bg-success text-success-foreground"
                                    >
                                      <Download className="w-4 h-4 mr-1" />
                                      Download Completed Document
                                    </Button>
                                  </div>
                                )}
                              </div>
                            </DialogContent>
                          </Dialog>

                          {request.completed_document_url && (
                            <Button
                              size="sm"
                              onClick={() => {
                                const { data } = supabase.storage
                                  .from('documents')
                                  .getPublicUrl(request.completed_document_url!);
                                window.open(data.publicUrl, '_blank');
                              }}
                              className="bg-success text-success-foreground"
                            >
                              <Download className="w-4 h-4 mr-1" />
                              Download Result
                            </Button>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </TabsContent>
          )}
        </Tabs>
      </div>

      <Footer />
    </div>
  );
};

export default LegalServices;