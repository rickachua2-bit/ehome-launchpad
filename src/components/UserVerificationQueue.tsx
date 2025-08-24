import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { 
  FileText, 
  Image, 
  CheckCircle2, 
  XCircle, 
  RotateCcw, 
  Eye, 
  Download,
  Clock,
  Building,
  Package,
  Truck,
  Shield
} from 'lucide-react';

interface UserDocument {
  id: string;
  document_type: string;
  file_name: string;
  file_path: string;
  file_type: string;
  upload_status: string;
  verification_notes?: string;
  created_at: string;
}

interface VerificationUser {
  id: string;
  name: string;
  email: string;
  role: string;
  company_name?: string;
  business_type?: string;
  fleet_size?: number;
  vehicle_types?: string[];
  phone: string;
  verification_status: string;
  documents_submitted_at: string;
  documents: UserDocument[];
}

export const UserVerificationQueue: React.FC = () => {
  const [users, setUsers] = useState<VerificationUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<VerificationUser | null>(null);
  const [actionNotes, setActionNotes] = useState('');
  const [actionType, setActionType] = useState<'approve' | 'reject' | 'resubmit' | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    fetchPendingVerifications();
  }, []);

  const fetchPendingVerifications = async () => {
    try {
      const { data, error } = await supabase
        .from('users')
        .select(`
          id,
          name,
          email,
          role,
          company_name,
          business_type,
          fleet_size,
          vehicle_types,
          phone,
          verification_status,
          user_verification_status (
            documents_submitted_at,
            verification_status
          ),
          user_documents (
            id,
            document_type,
            file_name,
            file_path,
            file_type,
            upload_status,
            verification_notes,
            created_at
          )
        `)
        .in('verification_status', ['documents_required', 'documents_submitted', 'under_review']);

      if (error) throw error;

      const formattedUsers: VerificationUser[] = data?.map((user: any) => ({
        ...user,
        documents_submitted_at: user.user_verification_status?.[0]?.documents_submitted_at || '',
        verification_status: user.user_verification_status?.[0]?.verification_status || user.verification_status,
        documents: Array.isArray(user.user_documents) ? user.user_documents : []
      })) || [];

      setUsers(formattedUsers);
    } catch (error) {
      console.error('Error fetching verification queue:', error);
      toast({
        title: "Error",
        description: "Failed to load verification queue",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleVerificationAction = async (userId: string, action: 'approve' | 'reject' | 'resubmit', notes: string = '') => {
    try {
      let newStatus = '';
      let userUpdates: any = {};

      switch (action) {
        case 'approve':
          newStatus = 'approved';
          userUpdates = {
            is_verified: true,
            verification_status: 'approved'
          };
          break;
        case 'reject':
          newStatus = 'rejected';
          userUpdates = {
            is_verified: false,
            verification_status: 'rejected'
          };
          break;
        case 'resubmit':
          newStatus = 'resubmission_required';
          userUpdates = {
            verification_status: 'resubmission_required'
          };
          break;
      }

      // Update user verification status
      const { error: statusError } = await supabase
        .from('user_verification_status')
        .update({
          verification_status: newStatus,
          reviewed_by: (await supabase.auth.getUser()).data.user?.id,
          reviewed_at: new Date().toISOString(),
          admin_notes: notes,
          rejection_reason: action === 'reject' ? notes : null
        })
        .eq('user_id', userId);

      if (statusError) throw statusError;

      // Update user record
      const { error: userError } = await supabase
        .from('users')
        .update(userUpdates)
        .eq('id', userId);

      if (userError) throw userError;

      // Update document statuses if approved
      if (action === 'approve') {
        const { error: docError } = await supabase
          .from('user_documents')
          .update({
            upload_status: 'verified',
            verified_by: (await supabase.auth.getUser()).data.user?.id,
            verified_at: new Date().toISOString()
          })
          .eq('user_id', userId);

        if (docError) throw docError;
      }

      toast({
        title: "Success",
        description: `User verification ${action}d successfully`,
      });

      fetchPendingVerifications();
      setSelectedUser(null);
      setActionNotes('');
      setActionType(null);

    } catch (error) {
      console.error('Error updating verification:', error);
      toast({
        title: "Error",
        description: "Failed to update verification status",
        variant: "destructive"
      });
    }
  };

  const downloadDocument = async (filePath: string, fileName: string) => {
    try {
      const { data, error } = await supabase.storage
        .from('user-documents')
        .download(filePath);

      if (error) throw error;

      const url = URL.createObjectURL(data);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

    } catch (error) {
      console.error('Error downloading document:', error);
      toast({
        title: "Error",
        description: "Failed to download document",
        variant: "destructive"
      });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'documents_submitted': return 'bg-blue-100 text-blue-800';
      case 'under_review': return 'bg-yellow-100 text-yellow-800';
      case 'approved': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      case 'resubmission_required': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'agent':
      case 'developer':
        return <Building className="h-4 w-4" />;
      case 'vendor':
        return <Package className="h-4 w-4" />;
      case 'logistics_provider':
        return <Truck className="h-4 w-4" />;
      case 'admin':
        return <Shield className="h-4 w-4" />;
      default:
        return null;
    }
  };

  const formatDocumentType = (type: string) => {
    return type.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  const pendingUsers = users.filter(u => ['documents_submitted', 'under_review'].includes(u.verification_status));
  const approvedUsers = users.filter(u => u.verification_status === 'approved');
  const rejectedUsers = users.filter(u => ['rejected', 'resubmission_required'].includes(u.verification_status));

  if (loading) {
    return <div className="flex items-center justify-center p-8">Loading verification queue...</div>;
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Eye className="h-5 w-5" />
            User Verification Queue
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="pending">
            <TabsList>
              <TabsTrigger value="pending">
                Pending ({pendingUsers.length})
              </TabsTrigger>
              <TabsTrigger value="approved">
                Approved ({approvedUsers.length})
              </TabsTrigger>
              <TabsTrigger value="rejected">
                Rejected ({rejectedUsers.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="pending" className="space-y-4 mt-6">
              {pendingUsers.length === 0 ? (
                <div className="text-center text-muted-foreground py-8">
                  No pending verifications
                </div>
              ) : (
                pendingUsers.map(user => (
                  <Card key={user.id} className="border-l-4 border-l-blue-500">
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            {getRoleIcon(user.role)}
                            <h3 className="font-semibold">{user.name}</h3>
                            <Badge className={getStatusColor(user.verification_status)}>
                              {user.verification_status.replace(/_/g, ' ')}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">{user.email}</p>
                          <p className="text-sm">Role: {user.role.replace(/_/g, ' ')}</p>
                          {user.company_name && (
                            <p className="text-sm">Company: {user.company_name}</p>
                          )}
                          <p className="text-sm">Documents: {user.documents.length} uploaded</p>
                          <p className="text-xs text-muted-foreground">
                            Submitted: {new Date(user.documents_submitted_at).toLocaleDateString()}
                          </p>
                        </div>
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button variant="outline" onClick={() => setSelectedUser(user)}>
                              <Eye className="h-4 w-4 mr-2" />
                              Review
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                            <DialogHeader>
                              <DialogTitle>Verify User: {user.name}</DialogTitle>
                            </DialogHeader>
                            
                            <div className="space-y-6">
                              {/* User Info */}
                              <div className="grid grid-cols-2 gap-4 p-4 bg-muted rounded-lg">
                                <div>
                                  <p><strong>Name:</strong> {user.name}</p>
                                  <p><strong>Email:</strong> {user.email}</p>
                                  <p><strong>Role:</strong> {user.role}</p>
                                  <p><strong>Phone:</strong> {user.phone}</p>
                                </div>
                                <div>
                                  {user.company_name && <p><strong>Company:</strong> {user.company_name}</p>}
                                  {user.business_type && <p><strong>Business Type:</strong> {user.business_type}</p>}
                                  {user.fleet_size && <p><strong>Fleet Size:</strong> {user.fleet_size}</p>}
                                </div>
                              </div>

                              {/* Documents */}
                              <div className="space-y-4">
                                <h4 className="font-semibold">Uploaded Documents</h4>
                                {user.documents.map(doc => (
                                  <div key={doc.id} className="flex items-center justify-between p-3 border rounded">
                                    <div className="flex items-center gap-3">
                                      {doc.file_type.startsWith('image/') ? (
                                        <Image className="h-5 w-5 text-blue-500" />
                                      ) : (
                                        <FileText className="h-5 w-5 text-gray-500" />
                                      )}
                                      <div>
                                        <p className="font-medium">{formatDocumentType(doc.document_type)}</p>
                                        <p className="text-sm text-muted-foreground">{doc.file_name}</p>
                                      </div>
                                    </div>
                                    <Button 
                                      variant="ghost" 
                                      size="sm"
                                      onClick={() => downloadDocument(doc.file_path, doc.file_name)}
                                    >
                                      <Download className="h-4 w-4" />
                                    </Button>
                                  </div>
                                ))}
                              </div>

                              {/* Action Buttons */}
                              <div className="space-y-4 border-t pt-4">
                                <Textarea 
                                  placeholder="Add notes for your decision..."
                                  value={actionNotes}
                                  onChange={(e) => setActionNotes(e.target.value)}
                                />
                                <div className="flex gap-2">
                                  <Button 
                                    variant="default" 
                                    onClick={() => handleVerificationAction(user.id, 'approve', actionNotes)}
                                    className="bg-green-600 hover:bg-green-700"
                                  >
                                    <CheckCircle2 className="h-4 w-4 mr-2" />
                                    Approve
                                  </Button>
                                  <Button 
                                    variant="destructive" 
                                    onClick={() => handleVerificationAction(user.id, 'reject', actionNotes)}
                                  >
                                    <XCircle className="h-4 w-4 mr-2" />
                                    Reject
                                  </Button>
                                  <Button 
                                    variant="outline" 
                                    onClick={() => handleVerificationAction(user.id, 'resubmit', actionNotes)}
                                  >
                                    <RotateCcw className="h-4 w-4 mr-2" />
                                    Request Resubmission
                                  </Button>
                                </div>
                              </div>
                            </div>
                          </DialogContent>
                        </Dialog>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </TabsContent>

            <TabsContent value="approved" className="space-y-4 mt-6">
              {approvedUsers.length === 0 ? (
                <div className="text-center text-muted-foreground py-8">
                  No approved users
                </div>
              ) : (
                approvedUsers.map(user => (
                  <Card key={user.id} className="border-l-4 border-l-green-500">
                    <CardContent className="pt-6">
                      <div className="flex items-center justify-between">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            {getRoleIcon(user.role)}
                            <h3 className="font-semibold">{user.name}</h3>
                            <Badge className="bg-green-100 text-green-800">Approved</Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">{user.email}</p>
                          <p className="text-sm">Role: {user.role.replace(/_/g, ' ')}</p>
                        </div>
                        <CheckCircle2 className="h-6 w-6 text-green-600" />
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </TabsContent>

            <TabsContent value="rejected" className="space-y-4 mt-6">
              {rejectedUsers.length === 0 ? (
                <div className="text-center text-muted-foreground py-8">
                  No rejected users
                </div>
              ) : (
                rejectedUsers.map(user => (
                  <Card key={user.id} className="border-l-4 border-l-red-500">
                    <CardContent className="pt-6">
                      <div className="flex items-center justify-between">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            {getRoleIcon(user.role)}
                            <h3 className="font-semibold">{user.name}</h3>
                            <Badge className="bg-red-100 text-red-800">
                              {user.verification_status.replace(/_/g, ' ')}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">{user.email}</p>
                          <p className="text-sm">Role: {user.role.replace(/_/g, ' ')}</p>
                        </div>
                        <XCircle className="h-6 w-6 text-red-600" />
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};