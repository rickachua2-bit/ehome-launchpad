import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import {
  Scale,
  FileText,
  Quote,
  Eye,
  DollarSign,
  Send,
  CheckCircle,
  Clock,
  AlertCircle,
  Download,
  User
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
  created_at: string;
  request_details?: string;
  admin_response?: string;
  admin_remarks?: string;
  completed_at?: string;
  completed_document_url?: string;
  completion_notes?: string;
  custom_quote_id?: string;
  delivery_method?: string;
  expected_delivery_date?: string;
  legal_opinion?: string;
  payment_confirmed_at?: string;
  payment_reference?: string;
  processing_notes?: string;
  verification_certificate_url?: string;
  user_email?: string;
}

export const AdminLegalServicesManagement = () => {
  const [legalRequests, setLegalRequests] = useState<LegalRequest[]>([]);
  const [customQuoteRequests, setCustomQuoteRequests] = useState<LegalRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedQuote, setSelectedQuote] = useState<LegalRequest | null>(null);
  const [quoteAmount, setQuoteAmount] = useState('');
  const [quoteResponse, setQuoteResponse] = useState('');
  const [processingQuote, setProcessingQuote] = useState(false);
  
  const { toast } = useToast();

  useEffect(() => {
    fetchLegalRequests();
  }, []);

  const fetchLegalRequests = async () => {
    try {
      // Fetch standard requests
      const { data: standardData, error: standardError } = await supabase
        .from('legal_services_requests')
        .select('*')
        .neq('status', 'pending_custom_quote')
        .order('created_at', { ascending: false });

      if (standardError) throw standardError;

      // Fetch custom quote requests
      const { data: customData, error: customError } = await supabase
        .from('legal_services_requests')
        .select('*')
        .eq('status', 'pending_custom_quote')
        .order('created_at', { ascending: false });

      if (customError) throw customError;

      setLegalRequests(standardData || []);
      setCustomQuoteRequests(customData || []);
    } catch (error: any) {
      console.error('Error fetching legal requests:', error);
      toast({
        title: "Error",
        description: "Failed to fetch legal requests",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const updateRequestStatus = async (requestId: string, newStatus: string) => {
    try {
      const { error } = await supabase
        .from('legal_services_requests')
        .update({ status: newStatus })
        .eq('id', requestId);

      if (error) throw error;

      toast({
        title: "Status Updated",
        description: `Request status updated to ${newStatus}`,
        variant: "default"
      });

      fetchLegalRequests();
    } catch (error: any) {
      console.error('Error updating status:', error);
      toast({
        title: "Error",
        description: "Failed to update status",
        variant: "destructive"
      });
    }
  };

  const submitCustomQuote = async () => {
    if (!selectedQuote || !quoteAmount || !quoteResponse.trim()) {
      toast({
        title: "Incomplete Information",
        description: "Please provide both quote amount and response message",
        variant: "destructive"
      });
      return;
    }

    setProcessingQuote(true);
    try {
      const { error } = await supabase
        .from('legal_services_requests')
        .update({
          status: 'pending_payment',
          pricing_amount: parseFloat(quoteAmount),
          admin_response: quoteResponse
        })
        .eq('id', selectedQuote.id);

      if (error) throw error;

      toast({
        title: "Quote Sent",
        description: `Custom quote of ₦${parseFloat(quoteAmount).toLocaleString()} sent to user`,
        variant: "default"
      });

      setSelectedQuote(null);
      setQuoteAmount('');
      setQuoteResponse('');
      fetchLegalRequests();
    } catch (error: any) {
      console.error('Error submitting quote:', error);
      toast({
        title: "Error",
        description: "Failed to submit custom quote",
        variant: "destructive"
      });
    } finally {
      setProcessingQuote(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending_payment: { label: 'Pending Payment', variant: 'secondary' as const, icon: Clock },
      paid: { label: 'Paid', variant: 'default' as const, icon: CheckCircle },
      in_progress: { label: 'In Progress', variant: 'default' as const, icon: FileText },
      completed: { label: 'Completed', variant: 'default' as const, icon: CheckCircle },
      delivered: { label: 'Delivered', variant: 'default' as const, icon: CheckCircle },
      pending_custom_quote: { label: 'Pending Quote', variant: 'secondary' as const, icon: Quote }
    };

    const config = statusConfig[status as keyof typeof statusConfig] || 
                  { label: status, variant: 'outline' as const, icon: AlertCircle };
    
    const Icon = config.icon;
    
    return (
      <Badge variant={config.variant} className="flex items-center gap-1">
        <Icon className="w-3 h-3" />
        {config.label}
      </Badge>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Scale className="w-8 h-8 animate-spin mx-auto mb-2" />
          <p>Loading legal services data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <Scale className="w-8 h-8 text-primary" />
        <div>
          <h1 className="text-2xl font-bold">Legal Services Management</h1>
          <p className="text-muted-foreground">Manage legal service requests and custom quotes</p>
        </div>
      </div>

      <Tabs defaultValue="requests" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="requests" className="flex items-center gap-2">
            <FileText className="w-4 h-4" />
            Standard Requests ({legalRequests.length})
          </TabsTrigger>
          <TabsTrigger value="quotes" className="flex items-center gap-2">
            <Quote className="w-4 h-4" />
            Custom Quotes ({customQuoteRequests.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="requests" className="space-y-4">
          {legalRequests.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Standard Requests</h3>
                <p className="text-muted-foreground">No legal service requests have been submitted yet.</p>
              </CardContent>
            </Card>
          ) : (
            legalRequests.map((request) => (
              <Card key={request.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <FileText className="w-5 h-5" />
                        {request.service_type === 'document_verification' ? 'Document Verification' : 
                         request.service_type === 'document_preparation' ? 'Document Preparation' : request.service_type}
                      </CardTitle>
                      <div className="flex items-center gap-2 mt-2">
                        <User className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm text-muted-foreground">User ID: {request.user_id}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      {getStatusBadge(request.status)}
                      <div className="text-lg font-bold text-primary mt-1">
                        ₦{request.pricing_amount.toLocaleString()}
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div>
                      <Label className="text-sm font-medium">Document Type</Label>
                      <p className="text-sm">{request.document_type}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Pricing Tier</Label>
                      <p className="text-sm capitalize">{request.pricing_tier.replace('_', ' ')}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Documents ({request.documents_uploaded.length})</Label>
                      <div className="flex gap-2 mt-1">
                        {request.documents_uploaded.map((doc, index) => (
                          <Button key={index} variant="outline" size="sm">
                            <Download className="w-3 h-3 mr-1" />
                            Doc {index + 1}
                          </Button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Submitted</Label>
                      <p className="text-sm">{new Date(request.created_at).toLocaleDateString()}</p>
                    </div>
                    
                    {request.status !== 'delivered' && (
                      <div className="flex gap-2 pt-2">
                        <Select
                          value={request.status}
                          onValueChange={(newStatus) => updateRequestStatus(request.id, newStatus)}
                        >
                          <SelectTrigger className="w-48">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="pending_payment">Pending Payment</SelectItem>
                            <SelectItem value="paid">Paid</SelectItem>
                            <SelectItem value="in_progress">In Progress</SelectItem>
                            <SelectItem value="completed">Completed</SelectItem>
                            <SelectItem value="delivered">Delivered</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>

        <TabsContent value="quotes" className="space-y-4">
          <div className="grid gap-4">
            {/* Custom Quote Requests List */}
            <div className="space-y-4">
              {customQuoteRequests.length === 0 ? (
                <Card>
                  <CardContent className="p-8 text-center">
                    <Quote className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">No Custom Quote Requests</h3>
                    <p className="text-muted-foreground">No custom quote requests have been submitted yet.</p>
                  </CardContent>
                </Card>
              ) : (
                customQuoteRequests.map((quote) => (
                  <Card key={quote.id}>
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="flex items-center gap-2">
                            <Quote className="w-5 h-5" />
                            Custom {quote.service_type === 'document_verification' ? 'Verification' : 
                                    quote.service_type === 'document_preparation' ? 'Preparation' : quote.service_type}
                          </CardTitle>
                          <div className="flex items-center gap-2 mt-2">
                            <User className="w-4 h-4 text-muted-foreground" />
                            <span className="text-sm text-muted-foreground">User ID: {quote.user_id}</span>
                          </div>
                        </div>
                        <div className="text-right">
                          {getStatusBadge(quote.status)}
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div>
                          <Label className="text-sm font-medium">Request Details</Label>
                          <p className="text-sm bg-muted p-2 rounded mt-1">{quote.request_details || 'No details provided'}</p>
                        </div>
                        <div>
                          <Label className="text-sm font-medium">Documents ({quote.documents_uploaded.length})</Label>
                          <div className="flex gap-2 mt-1">
                            {quote.documents_uploaded.map((doc, index) => (
                              <Button key={index} variant="outline" size="sm">
                                <Download className="w-3 h-3 mr-1" />
                                Doc {index + 1}
                              </Button>
                            ))}
                          </div>
                        </div>
                        <div>
                          <Label className="text-sm font-medium">Submitted</Label>
                          <p className="text-sm">{new Date(quote.created_at).toLocaleDateString()}</p>
                        </div>

                        {quote.status === 'pending_custom_quote' && (
                          <div className="flex gap-2 pt-2">
                            <Button
                              variant="outline"
                              onClick={() => setSelectedQuote(quote)}
                            >
                              <DollarSign className="w-4 h-4 mr-2" />
                              Provide Quote
                            </Button>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>

            {/* Quote Form Modal */}
            {selectedQuote && (
              <Card className="border-primary">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <DollarSign className="w-5 h-5" />
                    Provide Custom Quote
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Alert>
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                      Providing quote for User ID: {selectedQuote.user_id}<br/>
                      Service: Custom {selectedQuote.service_type === 'document_verification' ? 'Verification' : 
                                        selectedQuote.service_type === 'document_preparation' ? 'Preparation' : selectedQuote.service_type}<br/>
                      Documents: {selectedQuote.documents_uploaded.length} files
                    </AlertDescription>
                  </Alert>

                  <div>
                    <Label htmlFor="quote-amount">Quote Amount (₦)</Label>
                    <Input
                      id="quote-amount"
                      type="number"
                      placeholder="Enter amount in Naira"
                      value={quoteAmount}
                      onChange={(e) => setQuoteAmount(e.target.value)}
                    />
                  </div>

                  <div>
                    <Label htmlFor="quote-response">Response Message</Label>
                    <Textarea
                      id="quote-response"
                      placeholder="Explain the quote breakdown, timeline, and any special terms..."
                      value={quoteResponse}
                      onChange={(e) => setQuoteResponse(e.target.value)}
                      rows={4}
                    />
                  </div>

                  <div className="flex gap-2">
                    <Button
                      onClick={submitCustomQuote}
                      disabled={processingQuote || !quoteAmount || !quoteResponse.trim()}
                    >
                      {processingQuote ? (
                        "Sending..."
                      ) : (
                        <>
                          <Send className="w-4 h-4 mr-2" />
                          Send Quote
                        </>
                      )}
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        setSelectedQuote(null);
                        setQuoteAmount('');
                        setQuoteResponse('');
                      }}
                    >
                      Cancel
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};