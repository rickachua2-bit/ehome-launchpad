import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import {
  CheckCircle2,
  XCircle,
  Clock,
  AlertTriangle,
  TrendingUp,
  Users,
  FileCheck,
  RefreshCw,
  Eye
} from 'lucide-react';
import { format } from 'date-fns';

interface VerificationStats {
  totalUsers: number;
  autoVerified: number;
  manualReview: number;
  rejected: number;
  pending: number;
  successRate: number;
}

interface VerificationLog {
  id: string;
  user_id: string;
  verification_type: string;
  api_provider: string;
  verification_status: string;
  verification_score?: number;
  created_at: string;
  users?: {
    name: string;
    email: string;
    role: string;
  };
}

export const VerificationReports: React.FC = () => {
  const [stats, setStats] = useState<VerificationStats>({
    totalUsers: 0,
    autoVerified: 0,
    manualReview: 0,
    rejected: 0,
    pending: 0,
    successRate: 0
  });
  const [logs, setLogs] = useState<VerificationLog[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    fetchVerificationData();
  }, []);

  const fetchVerificationData = async () => {
    try {
      setLoading(true);

      // Fetch verification statistics
      const { data: verificationData, error: verificationError } = await supabase
        .from('user_verification_status')
        .select('verification_status, cac_verification_status, id_verification_status');

      if (verificationError) throw verificationError;

      // Calculate statistics
      const totalUsers = verificationData?.length || 0;
      const autoVerified = verificationData?.filter(u => u.verification_status === 'approved').length || 0;
      const manualReview = verificationData?.filter(u => u.verification_status === 'manual_review_required').length || 0;
      const rejected = verificationData?.filter(u => u.verification_status === 'rejected').length || 0;
      const pending = verificationData?.filter(u => u.verification_status === 'pending' || u.verification_status === 'documents_submitted').length || 0;
      const successRate = totalUsers > 0 ? Math.round((autoVerified / totalUsers) * 100) : 0;

      setStats({
        totalUsers,
        autoVerified,
        manualReview,
        rejected,
        pending,
        successRate
      });

      // Fetch recent verification logs
      const { data: logsData, error: logsError } = await supabase
        .from('verification_logs')
        .select(`
          id,
          user_id,
          verification_type,
          api_provider,
          verification_status,
          verification_score,
          created_at
        `)
        .order('created_at', { ascending: false })
        .limit(50);

      if (logsError) throw logsError;

      // Get user names for the logs
      const userIds = logsData?.map(log => log.user_id) || [];
      
      if (userIds.length > 0) {
        const { data: userDetailsData } = await supabase
          .from('users')
          .select('id, name, email, role')
          .in('id', userIds);

        // Combine logs with user data
        const logsWithUsers = logsData?.map(log => ({
          ...log,
          users: userDetailsData?.find(user => user.id === log.user_id)
        })).filter(log => log.users) as VerificationLog[];

        setLogs(logsWithUsers);
      } else {
        setLogs([]);
      }

    } catch (error) {
      console.error('Error fetching verification data:', error);
      toast({
        title: "Error",
        description: "Failed to load verification data",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success': return 'bg-green-100 text-green-800';
      case 'failed': return 'bg-red-100 text-red-800';
      case 'error': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getVerificationTypeIcon = (type: string) => {
    switch (type) {
      case 'cac': return '🏢';
      case 'nin': return '🆔';
      case 'bvn': return '🏦';
      case 'drivers_license': return '🚗';
      case 'smile_id': return '😊';
      default: return '📄';
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center p-8">Loading verification reports...</div>;
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Verification Analytics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-blue-600" />
                  <span className="text-sm text-muted-foreground">Total Users</span>
                </div>
                <div className="text-2xl font-bold mt-2">{stats.totalUsers}</div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-600" />
                  <span className="text-sm text-muted-foreground">Auto Verified</span>
                </div>
                <div className="text-2xl font-bold mt-2 text-green-600">{stats.autoVerified}</div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-yellow-600" />
                  <span className="text-sm text-muted-foreground">Manual Review</span>
                </div>
                <div className="text-2xl font-bold mt-2 text-yellow-600">{stats.manualReview}</div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-2">
                  <XCircle className="h-4 w-4 text-red-600" />
                  <span className="text-sm text-muted-foreground">Rejected</span>
                </div>
                <div className="text-2xl font-bold mt-2 text-red-600">{stats.rejected}</div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-blue-600" />
                  <span className="text-sm text-muted-foreground">Pending</span>
                </div>
                <div className="text-2xl font-bold mt-2 text-blue-600">{stats.pending}</div>
              </CardContent>
            </Card>
          </div>

          <Card className="mb-6">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Auto-Verification Success Rate</span>
                <span className="text-sm text-muted-foreground">{stats.successRate}%</span>
              </div>
              <Progress value={stats.successRate} className="h-2" />
              <p className="text-xs text-muted-foreground mt-2">
                {stats.autoVerified} of {stats.totalUsers} users automatically verified
              </p>
            </CardContent>
          </Card>

          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">Recent Verification Activities</h3>
            <Button variant="outline" size="sm" onClick={fetchVerificationData}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          </div>

          <Tabs defaultValue="all">
            <TabsList>
              <TabsTrigger value="all">All Activities</TabsTrigger>
              <TabsTrigger value="success">Successful</TabsTrigger>
              <TabsTrigger value="failed">Failed</TabsTrigger>
            </TabsList>

            <TabsContent value="all" className="space-y-4 mt-4">
              {logs.length === 0 ? (
                <div className="text-center text-muted-foreground py-8">
                  No verification activities found
                </div>
              ) : (
                <div className="space-y-3">
                  {logs.map(log => (
                    <Card key={log.id} className="border-l-4 border-l-blue-200">
                      <CardContent className="pt-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <span className="text-lg">
                              {getVerificationTypeIcon(log.verification_type)}
                            </span>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-medium">{log.users?.name}</span>
                                <Badge className={getStatusColor(log.verification_status)}>
                                  {log.verification_status}
                                </Badge>
                                {log.verification_score && (
                                  <Badge variant="outline">
                                    Score: {log.verification_score}%
                                  </Badge>
                                )}
                              </div>
                              <p className="text-sm text-muted-foreground">
                                {log.verification_type.toUpperCase()} via {log.api_provider}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {log.users?.email} • {format(new Date(log.created_at), 'MMM d, yyyy HH:mm')}
                              </p>
                            </div>
                          </div>
                          <Button variant="ghost" size="sm">
                            <Eye className="h-4 w-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="success" className="space-y-4 mt-4">
              {logs.filter(log => log.verification_status === 'success').map(log => (
                <Card key={log.id} className="border-l-4 border-l-green-500">
                  <CardContent className="pt-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <CheckCircle2 className="h-5 w-5 text-green-600" />
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{log.users?.name}</span>
                            {log.verification_score && (
                              <Badge variant="outline" className="text-green-600">
                                {log.verification_score}% Match
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {log.verification_type.toUpperCase()} verification successful
                          </p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </TabsContent>

            <TabsContent value="failed" className="space-y-4 mt-4">
              {logs.filter(log => log.verification_status === 'failed' || log.verification_status === 'error').map(log => (
                <Card key={log.id} className="border-l-4 border-l-red-500">
                  <CardContent className="pt-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <XCircle className="h-5 w-5 text-red-600" />
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{log.users?.name}</span>
                            <Badge className="bg-red-100 text-red-800">
                              {log.verification_status}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {log.verification_type.toUpperCase()} verification failed
                          </p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};