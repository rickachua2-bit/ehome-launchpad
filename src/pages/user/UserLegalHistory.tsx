import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  FileText, 
  Download, 
  Search, 
  Filter,
  Calendar,
  DollarSign,
  Clock,
  CheckCircle,
  AlertCircle,
  Eye,
  Receipt
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useCustomAuth } from "@/hooks/useCustomAuth";
import { toast } from "@/hooks/use-toast";
import { format } from "date-fns";

interface LegalRequest {
  id: string;
  request_reference: string;
  service_type: string;
  document_names: string[];
  status: string;
  total_amount: number;
  payment_status: string;
  created_at: string;
  completed_at?: string;
  files: LegalFile[];
}

interface LegalFile {
  id: string;
  file_name: string;
  file_type: string;
  file_category: string;
  is_final_output: boolean;
  download_count: number;
  created_at: string;
}

const UserLegalHistory = () => {
  const { user } = useCustomAuth();
  const [requests, setRequests] = useState<LegalRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [serviceTypeFilter, setServiceTypeFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");

  useEffect(() => {
    fetchLegalHistory();
  }, [user]);

  const fetchLegalHistory = async () => {
    if (!user) return;

    try {
      setLoading(true);
      
      // Fetch legal service requests with files
      const { data: requestsData, error } = await supabase
        .from('legal_services_requests')
        .select(`
          *,
          legal_service_files (
            id,
            file_name,
            file_type,
            file_category,
            is_final_output,
            download_count,
            created_at
          )
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const formattedRequests = requestsData?.map(request => ({
        ...request,
        document_names: request.documents_uploaded || [],
        files: request.legal_service_files || []
      })) || [];

      setRequests(formattedRequests);
    } catch (error) {
      console.error('Error fetching legal history:', error);
      toast({
        title: "Error",
        description: "Failed to load legal history",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (fileId: string, fileName: string) => {
    try {
      // Generate secure download URL
      const { data, error } = await supabase
        .rpc('generate_secure_download_url', { 
          file_id: fileId,
          expires_in_minutes: 10 
        });

      if (error) throw error;

      // For now, we'll simulate the download
      toast({
        title: "Download Started",
        description: `Downloading ${fileName}... (Secure link expires in 10 minutes)`
      });
      
      // In a real implementation, you would redirect to the secure URL
      // window.open(data, '_blank');
      
    } catch (error) {
      console.error('Error generating download link:', error);
      toast({
        title: "Download Failed",
        description: "Failed to generate secure download link",
        variant: "destructive"
      });
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { variant: "outline" as const, color: "text-yellow-600", icon: Clock },
      in_review: { variant: "secondary" as const, color: "text-blue-600", icon: Eye },
      in_progress: { variant: "secondary" as const, color: "text-purple-600", icon: AlertCircle },
      completed: { variant: "default" as const, color: "text-green-600", icon: CheckCircle },
      delivered: { variant: "default" as const, color: "text-emerald-600", icon: CheckCircle }
    };

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
    const Icon = config.icon;

    return (
      <Badge variant={config.variant} className={`${config.color} flex items-center gap-1`}>
        <Icon className="h-3 w-3" />
        {status.replace('_', ' ').toUpperCase()}
      </Badge>
    );
  };

  const getPaymentStatusBadge = (paymentStatus: string) => {
    const config = {
      pending: { variant: "outline" as const, color: "text-orange-600" },
      paid: { variant: "default" as const, color: "text-green-600" },
      failed: { variant: "destructive" as const, color: "text-red-600" }
    };

    const statusConfig = config[paymentStatus as keyof typeof config] || config.pending;

    return (
      <Badge variant={statusConfig.variant} className={statusConfig.color}>
        {paymentStatus.toUpperCase()}
      </Badge>
    );
  };

  const filteredRequests = requests.filter(request => {
    const matchesSearch = searchTerm === "" || 
      request.document_names.some(name => name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      request.request_reference.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === "all" || request.status === statusFilter;
    const matchesServiceType = serviceTypeFilter === "all" || request.service_type === serviceTypeFilter;
    
    return matchesSearch && matchesStatus && matchesServiceType;
  }).sort((a, b) => {
    switch (sortBy) {
      case "newest":
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      case "oldest":
        return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      case "amount_high":
        return b.total_amount - a.total_amount;
      case "amount_low":
        return a.total_amount - b.total_amount;
      default:
        return 0;
    }
  });

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Legal History</h1>
          <p className="text-muted-foreground">Loading your legal service requests...</p>
        </div>
        <div className="grid gap-4">
          {[1, 2, 3].map(i => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-20 bg-muted rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Legal History</h1>
        <p className="text-muted-foreground">View and download all your legal service requests</p>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search documents..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="in_review">In Review</SelectItem>
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="delivered">Delivered</SelectItem>
              </SelectContent>
            </Select>

            <Select value={serviceTypeFilter} onValueChange={setServiceTypeFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by service" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Services</SelectItem>
                <SelectItem value="verification">Verification</SelectItem>
                <SelectItem value="preparation">Preparation</SelectItem>
              </SelectContent>
            </Select>

            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger>
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest First</SelectItem>
                <SelectItem value="oldest">Oldest First</SelectItem>
                <SelectItem value="amount_high">Amount: High to Low</SelectItem>
                <SelectItem value="amount_low">Amount: Low to High</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Results Summary */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Showing {filteredRequests.length} of {requests.length} requests
        </p>
      </div>

      {/* Legal History List */}
      <div className="space-y-4">
        {filteredRequests.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Legal Requests Found</h3>
              <p className="text-muted-foreground">
                {requests.length === 0 
                  ? "You haven't made any legal service requests yet."
                  : "No requests match your current filters."
                }
              </p>
            </CardContent>
          </Card>
        ) : (
          filteredRequests.map((request) => (
            <Card key={request.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Request Details */}
                  <div className="lg:col-span-2 space-y-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="font-semibold text-lg">
                            {request.service_type === 'verification' ? 'Document Verification' : 'Document Preparation'}
                          </h3>
                          {getStatusBadge(request.status)}
                        </div>
                        <p className="text-sm text-muted-foreground mb-1">
                          Reference: {request.request_reference}
                        </p>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            {format(new Date(request.created_at), 'MMM dd, yyyy')}
                          </div>
                          <div className="flex items-center gap-1">
                            <DollarSign className="h-4 w-4" />
                            ₦{request.total_amount.toLocaleString()}
                          </div>
                          {getPaymentStatusBadge(request.payment_status)}
                        </div>
                      </div>
                    </div>

                    {/* Document Names */}
                    <div>
                      <h4 className="font-medium mb-2">Documents:</h4>
                      <div className="flex flex-wrap gap-2">
                        {request.document_names.map((name, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {name}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    {/* Completion Status */}
                    {request.completed_at && (
                      <div className="text-sm text-muted-foreground">
                        <strong>Completed:</strong> {format(new Date(request.completed_at), 'MMM dd, yyyy HH:mm')}
                      </div>
                    )}
                  </div>

                  {/* Files and Actions */}
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-medium mb-3">Available Files:</h4>
                      <div className="space-y-2">
                        {request.files.length === 0 ? (
                          <p className="text-sm text-muted-foreground">No files available yet</p>
                        ) : (
                          request.files.map((file) => (
                            <div key={file.id} className="flex items-center justify-between p-2 border rounded-lg">
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium truncate">{file.file_name}</p>
                                <p className="text-xs text-muted-foreground">
                                  {file.file_category} • Downloaded {file.download_count} times
                                </p>
                              </div>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleDownload(file.id, file.file_name)}
                                className="ml-2"
                              >
                                <Download className="h-4 w-4" />
                              </Button>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    {/* Receipt Download */}
                    {request.payment_status === 'paid' && (
                      <Button variant="outline" size="sm" className="w-full">
                        <Receipt className="h-4 w-4 mr-2" />
                        Download Receipt
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

export default UserLegalHistory;