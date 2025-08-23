import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { 
  Flag, 
  AlertTriangle, 
  CheckCircle, 
  XCircle, 
  Eye, 
  MapPin, 
  Calendar, 
  User,
  FileText
} from 'lucide-react';
import { usePropertyStatus, type PropertyStatusReport } from '@/hooks/usePropertyStatus';
import { PropertyStatusBadge } from './PropertyStatusBadge';

export const AdminPropertyReportsDashboard = () => {
  const { 
    reports, 
    loading, 
    fetchAllReports, 
    reviewReport 
  } = usePropertyStatus();
  
  const [selectedReport, setSelectedReport] = useState<PropertyStatusReport | null>(null);
  const [reviewDecision, setReviewDecision] = useState<'resolved' | 'dismissed'>('resolved');
  const [adminNotes, setAdminNotes] = useState('');
  const [newPropertyStatus, setNewPropertyStatus] = useState('');
  const [reviewLoading, setReviewLoading] = useState(false);

  useEffect(() => {
    fetchAllReports();
  }, []);

  const pendingReports = reports.filter(r => r.status === 'pending');
  const reviewedReports = reports.filter(r => r.status === 'reviewed');

  const getReportTypeInfo = (type: string) => {
    switch (type) {
      case 'unavailable':
        return { label: 'Unavailable', color: 'text-red-600', bg: 'bg-red-100' };
      case 'rented':
        return { label: 'Rented', color: 'text-blue-600', bg: 'bg-blue-100' };
      case 'sold':
        return { label: 'Sold', color: 'text-gray-600', bg: 'bg-gray-100' };
      case 'wrong_price':
        return { label: 'Wrong Price', color: 'text-orange-600', bg: 'bg-orange-100' };
      case 'wrong_details':
        return { label: 'Wrong Details', color: 'text-purple-600', bg: 'bg-purple-100' };
      default:
        return { label: type, color: 'text-gray-600', bg: 'bg-gray-100' };
    }
  };

  const handleReviewSubmit = async () => {
    if (!selectedReport) return;

    setReviewLoading(true);
    try {
      await reviewReport(
        selectedReport.id,
        reviewDecision,
        adminNotes,
        reviewDecision === 'resolved' ? newPropertyStatus : undefined
      );
      
      setSelectedReport(null);
      setAdminNotes('');
      setNewPropertyStatus('');
      await fetchAllReports();
    } catch (error) {
      console.error('Error reviewing report:', error);
    } finally {
      setReviewLoading(false);
    }
  };

  const ReportCard = ({ report }: { report: PropertyStatusReport }) => {
    const reportInfo = getReportTypeInfo(report.report_type);
    
    return (
      <Card className="mb-4">
        <CardContent className="p-4">
          <div className="flex items-start justify-between">
            <div className="space-y-2 flex-1">
              <div className="flex items-center gap-2">
                <Badge className={`${reportInfo.bg} ${reportInfo.color} border-0 text-xs`}>
                  {reportInfo.label}
                </Badge>
                <Badge variant={report.status === 'pending' ? 'destructive' : 'secondary'} className="text-xs">
                  {report.status}
                </Badge>
              </div>
              
              <div className="space-y-1">
                <h4 className="font-semibold">{(report as any).properties?.title || 'Property'}</h4>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3 w-3" />
                    {(report as any).properties?.location || 'Location not available'}
                  </span>
                  <span className="flex items-center gap-1">
                    <User className="h-3 w-3" />
                    {(report as any).reported_by_profile?.full_name || 'Anonymous'}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {new Date(report.created_at).toLocaleDateString()}
                  </span>
                </div>
                
                {report.report_reason && (
                  <p className="text-sm text-muted-foreground mt-2">
                    <strong>Reason:</strong> {report.report_reason}
                  </p>
                )}
              </div>
            </div>
            
            <div className="flex gap-2">
              {report.status === 'pending' && (
                <Dialog>
                  <DialogTrigger asChild>
                    <Button 
                      size="sm" 
                      onClick={() => {
                        setSelectedReport(report);
                        setReviewDecision('resolved');
                        setAdminNotes('');
                        setNewPropertyStatus('');
                      }}
                    >
                      <Eye className="h-4 w-4 mr-1" />
                      Review
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Review Property Report</DialogTitle>
                    </DialogHeader>
                    
                    <div className="space-y-4">
                      <Alert>
                        <FileText className="h-4 w-4" />
                        <AlertDescription>
                          <strong>Report Type:</strong> {reportInfo.label}<br />
                          <strong>Property:</strong> {(report as any).properties?.title}<br />
                          <strong>Reported by:</strong> {(report as any).reported_by_profile?.full_name}
                        </AlertDescription>
                      </Alert>

                      {report.report_reason && (
                        <div>
                          <Label>User's Reason</Label>
                          <div className="p-3 bg-muted rounded-md text-sm">
                            {report.report_reason}
                          </div>
                        </div>
                      )}

                      <div>
                        <Label>Review Decision</Label>
                        <Select value={reviewDecision} onValueChange={(value: 'resolved' | 'dismissed') => setReviewDecision(value)}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="resolved">Resolve (Accept report)</SelectItem>
                            <SelectItem value="dismissed">Dismiss (Reject report)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {reviewDecision === 'resolved' && (
                        <div>
                          <Label>New Property Status</Label>
                          <Select value={newPropertyStatus} onValueChange={setNewPropertyStatus}>
                            <SelectTrigger>
                              <SelectValue placeholder="Select new status" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="available">Available</SelectItem>
                              <SelectItem value="rented">Rented</SelectItem>
                              <SelectItem value="sold">Sold</SelectItem>
                              <SelectItem value="flagged">Flagged</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      )}

                      <div>
                        <Label>Admin Notes</Label>
                        <Textarea
                          placeholder="Enter your review notes..."
                          value={adminNotes}
                          onChange={(e) => setAdminNotes(e.target.value)}
                          rows={3}
                        />
                      </div>

                      <div className="flex gap-2">
                        <Button variant="outline" onClick={() => setSelectedReport(null)} className="flex-1">
                          Cancel
                        </Button>
                        <Button 
                          onClick={handleReviewSubmit}
                          disabled={reviewLoading || (reviewDecision === 'resolved' && !newPropertyStatus)}
                          className="flex-1"
                        >
                          {reviewLoading ? 'Processing...' : 'Submit Review'}
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              )}
              
              {report.status === 'reviewed' && (
                <div className="text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    {reviewDecision === 'resolved' ? (
                      <CheckCircle className="h-4 w-4 text-green-500" />
                    ) : (
                      <XCircle className="h-4 w-4 text-red-500" />
                    )}
                    Reviewed by {(report as any).reviewed_by_profile?.full_name || 'Admin'}
                  </div>
                  {report.reviewed_at && (
                    <div className="text-xs">
                      {new Date(report.reviewed_at).toLocaleDateString()}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pending Reports</p>
                <p className="text-2xl font-bold text-red-600">{pendingReports.length}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Reviewed Reports</p>
                <p className="text-2xl font-bold text-green-600">{reviewedReports.length}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Reports</p>
                <p className="text-2xl font-bold">{reports.length}</p>
              </div>
              <Flag className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Reports List */}
      <Card>
        <CardHeader>
          <CardTitle>Property Status Reports</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="pending">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="pending">
                Pending ({pendingReports.length})
              </TabsTrigger>
              <TabsTrigger value="reviewed">
                Reviewed ({reviewedReports.length})
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="pending" className="mt-4">
              {pendingReports.length === 0 ? (
                <div className="text-center py-8">
                  <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
                  <p className="text-muted-foreground">No pending reports</p>
                </div>
              ) : (
                <div>
                  {pendingReports.map(report => (
                    <ReportCard key={report.id} report={report} />
                  ))}
                </div>
              )}
            </TabsContent>
            
            <TabsContent value="reviewed" className="mt-4">
              {reviewedReports.length === 0 ? (
                <div className="text-center py-8">
                  <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No reviewed reports yet</p>
                </div>
              ) : (
                <div>
                  {reviewedReports.map(report => (
                    <ReportCard key={report.id} report={report} />
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};