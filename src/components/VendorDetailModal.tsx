import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { 
  User, 
  Building, 
  FileText, 
  Wallet, 
  Star, 
  Package,
  CheckCircle,
  XCircle,
  AlertCircle,
  Download,
  Eye,
  MessageSquare
} from 'lucide-react';

interface VendorDetailModalProps {
  vendor: any;
  isOpen: boolean;
  onClose: () => void;
  onVendorUpdate: () => void;
}

export function VendorDetailModal({ vendor, isOpen, onClose, onVendorUpdate }: VendorDetailModalProps) {
  const [documents, setDocuments] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [adminNotes, setAdminNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (vendor && isOpen) {
      fetchVendorDetails();
    }
  }, [vendor, isOpen]);

  const fetchVendorDetails = async () => {
    try {
      setLoading(true);
      
      // Fetch vendor documents
      const { data: docsData } = await supabase
        .from('vendor_documents')
        .select('*')
        .eq('vendor_id', vendor.id)
        .order('created_at', { ascending: false });

      // Fetch vendor products
      const { data: productsData } = await supabase
        .from('products')
        .select('*')
        .eq('vendor_id', vendor.id)
        .limit(10);

      // Fetch wallet transactions
      const { data: transactionsData } = await supabase
        .from('wallet_transactions')
        .select('*')
        .eq('user_id', vendor.user_id)
        .order('created_at', { ascending: false })
        .limit(20);

      // Fetch reviews (if available)
      const { data: reviewsData } = await supabase
        .from('vendor_reviews')
        .select('*')
        .eq('vendor_id', vendor.id)
        .order('created_at', { ascending: false })
        .limit(10);

      setDocuments(docsData || []);
      setProducts(productsData || []);
      setTransactions(transactionsData || []);
      setReviews(reviewsData || []);
    } catch (error) {
      console.error('Error fetching vendor details:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDocumentAction = async (documentId: string, action: 'approve' | 'reject', reason?: string) => {
    try {
      const { error } = await supabase
        .from('vendor_documents')
        .update({
          verification_status: action === 'approve' ? 'approved' : 'rejected',
          reviewed_by: (await supabase.auth.getUser()).data.user?.id,
          reviewed_at: new Date().toISOString(),
          rejection_reason: reason || null
        })
        .eq('id', documentId);

      if (error) throw error;

      // Log admin action
      await supabase.rpc('log_vendor_admin_action', {
        p_vendor_id: vendor.id,
        p_admin_id: (await supabase.auth.getUser()).data.user?.id,
        p_action_type: action === 'approve' ? 'document_approve' : 'document_reject',
        p_new_value: action === 'approve' ? 'approved' : 'rejected',
        p_notes: reason
      });

      toast({
        title: "Success",
        description: `Document ${action === 'approve' ? 'approved' : 'rejected'} successfully`,
      });

      fetchVendorDetails();
      onVendorUpdate();
    } catch (error) {
      console.error('Error updating document:', error);
      toast({
        title: "Error",
        description: "Failed to update document status.",
        variant: "destructive",
      });
    }
  };

  const saveAdminNotes = async () => {
    try {
      await supabase.rpc('log_vendor_admin_action', {
        p_vendor_id: vendor.id,
        p_admin_id: (await supabase.auth.getUser()).data.user?.id,
        p_action_type: 'admin_notes',
        p_notes: adminNotes
      });

      toast({
        title: "Success",
        description: "Admin notes saved successfully",
      });
      setAdminNotes('');
    } catch (error) {
      console.error('Error saving notes:', error);
      toast({
        title: "Error",
        description: "Failed to save admin notes.",
        variant: "destructive",
      });
    }
  };

  const getDocumentStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return { label: 'Approved', color: 'bg-success/10 text-success border-success/20', icon: CheckCircle };
      case 'rejected':
        return { label: 'Rejected', color: 'bg-destructive/10 text-destructive border-destructive/20', icon: XCircle };
      default:
        return { label: 'Pending', color: 'bg-warning/10 text-warning border-warning/20', icon: AlertCircle };
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Building className="w-5 h-5" />
            {vendor.business_name}
          </DialogTitle>
          <DialogDescription>
            Vendor ID: {vendor.id} • Joined: {new Date(vendor.created_at).toLocaleDateString()}
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="documents">Documents</TabsTrigger>
            <TabsTrigger value="products">Products</TabsTrigger>
            <TabsTrigger value="wallet">Wallet</TabsTrigger>
            <TabsTrigger value="reviews">Reviews</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardHeader className="flex flex-row items-center space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Business Information</CardTitle>
                  <User className="h-4 w-4 ml-auto" />
                </CardHeader>
                <CardContent className="space-y-2">
                  <div>
                    <p className="text-sm text-muted-foreground">Business Name</p>
                    <p className="font-medium">{vendor.business_name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Contact Person</p>
                    <p className="font-medium">{vendor.contact_person}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Email</p>
                    <p className="font-medium">{vendor.email}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Phone</p>
                    <p className="font-medium">{vendor.phone}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Business Type</p>
                    <p className="font-medium">{vendor.business_type}</p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Verification Details</CardTitle>
                  <FileText className="h-4 w-4 ml-auto" />
                </CardHeader>
                <CardContent className="space-y-2">
                  <div>
                    <p className="text-sm text-muted-foreground">Government ID</p>
                    <p className="font-medium">{vendor.government_id_type}: {vendor.government_id_number}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">KYC Status</p>
                    <Badge className={
                      vendor.kyc_status === 'verified' ? 'bg-success/10 text-success' :
                      vendor.kyc_status === 'rejected' ? 'bg-destructive/10 text-destructive' :
                      'bg-warning/10 text-warning'
                    }>
                      {vendor.kyc_status}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Tier</p>
                    <Badge className={
                      vendor.tier === 'tier_3_trusted' ? 'bg-warning/10 text-warning' :
                      vendor.tier === 'tier_2_verified' ? 'bg-success/10 text-success' :
                      'bg-muted text-muted-foreground'
                    }>
                      {vendor.tier === 'tier_3_trusted' ? 'Trusted' :
                       vendor.tier === 'tier_2_verified' ? 'Verified' : 'Basic'}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Status</p>
                    <Badge className={vendor.is_active ? 'bg-success/10 text-success' : 'bg-destructive/10 text-destructive'}>
                      {vendor.is_active ? 'Active' : 'Suspended'}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Admin Notes Section */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="w-4 h-4" />
                  Admin Notes
                </CardTitle>
                <CardDescription>Add internal notes about this vendor (visible only to admins)</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea
                  placeholder="Enter admin notes..."
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  rows={3}
                />
                <Button onClick={saveAdminNotes} disabled={!adminNotes.trim()}>
                  Save Notes
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="documents" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Uploaded Documents</CardTitle>
                <CardDescription>Review and approve/reject vendor documents</CardDescription>
              </CardHeader>
              <CardContent>
                {documents.length === 0 ? (
                  <p className="text-muted-foreground">No documents uploaded yet.</p>
                ) : (
                  <div className="space-y-4">
                    {documents.map((doc) => {
                      const statusBadge = getDocumentStatusBadge(doc.verification_status);
                      const StatusIcon = statusBadge.icon;

                      return (
                        <div key={doc.id} className="flex items-center justify-between p-4 border rounded-lg">
                          <div className="flex items-center gap-4">
                            <FileText className="w-8 h-8 text-muted-foreground" />
                            <div>
                              <p className="font-medium">{doc.document_name}</p>
                              <p className="text-sm text-muted-foreground">
                                {doc.document_type.replace('_', ' ').toUpperCase()}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                Uploaded: {new Date(doc.created_at).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge className={statusBadge.color}>
                              <StatusIcon className="w-3 h-3 mr-1" />
                              {statusBadge.label}
                            </Badge>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => window.open(doc.document_url, '_blank')}
                            >
                              <Eye className="w-3 h-3 mr-1" />
                              View
                            </Button>
                            {doc.verification_status === 'pending' && (
                              <>
                                <Button
                                  size="sm"
                                  onClick={() => handleDocumentAction(doc.id, 'approve')}
                                  className="bg-success hover:bg-success/80"
                                >
                                  <CheckCircle className="w-3 h-3 mr-1" />
                                  Approve
                                </Button>
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  onClick={() => handleDocumentAction(doc.id, 'reject', 'Document rejected by admin')}
                                >
                                  <XCircle className="w-3 h-3 mr-1" />
                                  Reject
                                </Button>
                              </>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="products" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="w-4 h-4" />
                  Products ({products.length})
                </CardTitle>
                <CardDescription>Recent products uploaded by this vendor</CardDescription>
              </CardHeader>
              <CardContent>
                {products.length === 0 ? (
                  <p className="text-muted-foreground">No products uploaded yet.</p>
                ) : (
                  <div className="space-y-4">
                    {products.map((product) => (
                      <div key={product.id} className="flex items-center gap-4 p-4 border rounded-lg">
                        {product.images && product.images[0] && (
                          <img 
                            src={product.images[0]} 
                            alt={product.name}
                            className="w-16 h-16 object-cover rounded"
                          />
                        )}
                        <div className="flex-1">
                          <p className="font-medium">{product.name}</p>
                          <p className="text-sm text-muted-foreground">{product.description}</p>
                          <p className="text-sm font-medium">₦{product.price?.toLocaleString()}</p>
                        </div>
                        <Badge className={product.is_available ? 'bg-success/10 text-success' : 'bg-muted text-muted-foreground'}>
                          {product.is_available ? 'Available' : 'Unavailable'}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="wallet" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Wallet className="w-4 h-4" />
                  Wallet Activity
                </CardTitle>
                <CardDescription>Recent wallet transactions and balance information</CardDescription>
              </CardHeader>
              <CardContent>
                {transactions.length === 0 ? (
                  <p className="text-muted-foreground">No wallet transactions found.</p>
                ) : (
                  <div className="space-y-4">
                    {transactions.map((transaction) => (
                      <div key={transaction.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div>
                          <p className="font-medium">{transaction.description}</p>
                          <p className="text-sm text-muted-foreground">{transaction.transaction_type}</p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(transaction.created_at).toLocaleString()}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className={`font-medium ${
                            transaction.amount > 0 ? 'text-success' : 'text-destructive'
                          }`}>
                            {transaction.amount > 0 ? '+' : ''}₦{Math.abs(transaction.amount).toLocaleString()}
                          </p>
                          <Badge className={
                            transaction.status === 'completed' ? 'bg-success/10 text-success' :
                            transaction.status === 'failed' ? 'bg-destructive/10 text-destructive' :
                            'bg-warning/10 text-warning'
                          }>
                            {transaction.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="reviews" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Star className="w-4 h-4" />
                  Customer Reviews
                </CardTitle>
                <CardDescription>Recent reviews and ratings from customers</CardDescription>
              </CardHeader>
              <CardContent>
                {reviews.length === 0 ? (
                  <p className="text-muted-foreground">No reviews yet.</p>
                ) : (
                  <div className="space-y-4">
                    {reviews.map((review) => (
                      <div key={review.id} className="p-4 border rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <div className="flex">
                              {[...Array(5)].map((_, i) => (
                                <Star 
                                  key={i} 
                                  className={`w-4 h-4 ${
                                    i < review.rating ? 'text-warning fill-warning' : 'text-muted-foreground'
                                  }`} 
                                />
                              ))}
                            </div>
                            <span className="text-sm text-muted-foreground">
                              {new Date(review.created_at).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                        <p className="text-sm">{review.comment}</p>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}