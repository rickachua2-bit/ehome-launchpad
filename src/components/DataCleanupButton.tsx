import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Trash2, Database, AlertTriangle, CheckCircle, Clock, Eye } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface CleanupResults {
  success: boolean;
  runId: string;
  dryRun: boolean;
  deletedCounts: Record<string, number>;
  summary: Record<string, any>;
  totalDeleted: number;
  error?: string;
  details?: string;
}

interface CleanupRun {
  id: string;
  started_at: string;
  finished_at: string | null;
  status: string;
  deleted_counts: any;
  summary: any;
  notes: string | null;
}

export function DataCleanupButton() {
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<CleanupResults | null>(null);
  const [dryRun, setDryRun] = useState(true);
  const [recentRuns, setRecentRuns] = useState<CleanupRun[]>([]);
  const [showDialog, setShowDialog] = useState(false);
  const { toast } = useToast();

  const fetchRecentRuns = async () => {
    try {
      const { data, error } = await supabase
        .from('data_cleanup_runs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(5);

      if (error) {
        console.error('Error fetching cleanup runs:', error);
      } else {
        setRecentRuns(data || []);
      }
    } catch (error) {
      console.error('Error fetching recent runs:', error);
    }
  };

  const handleCleanup = async () => {
    setIsLoading(true);
    setResults(null);

    try {
      const { data, error } = await supabase.functions.invoke('data-cleanup', {
        body: { dryRun }
      });

      if (error) {
        console.error('Cleanup function error:', error);
        toast({
          title: "Cleanup Failed",
          description: error.message || "Failed to run data cleanup",
          variant: "destructive",
        });
        return;
      }

      setResults(data);
      
      if (data.success) {
        toast({
          title: dryRun ? "Dry Run Completed" : "Cleanup Completed",
          description: dryRun 
            ? `Found ${data.totalDeleted} records that would be deleted`
            : `Successfully deleted ${data.totalDeleted} demo/test records`,
        });
      } else {
        toast({
          title: "Cleanup Failed",
          description: data.error || "Unknown error occurred",
          variant: "destructive",
        });
      }

      // Refresh recent runs
      await fetchRecentRuns();

    } catch (error) {
      console.error('Error invoking cleanup:', error);
      toast({
        title: "Cleanup Failed",
        description: "Failed to connect to cleanup service",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDialogOpen = (open: boolean) => {
    setShowDialog(open);
    if (open) {
      fetchRecentRuns();
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-500';
      case 'failed': return 'bg-red-500';
      case 'running': return 'bg-yellow-500';
      default: return 'bg-gray-500';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  return (
    <Dialog open={showDialog} onOpenChange={handleDialogOpen}>
      <DialogTrigger asChild>
        <Button variant="destructive" className="gap-2">
          <Database className="h-4 w-4" />
          Run Data Cleanup
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Trash2 className="h-5 w-5" />
            Production Data Cleanup
          </DialogTitle>
          <DialogDescription>
            Remove all demo, test, and placeholder records from the database before production launch.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Warning Alert */}
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              <strong>Production Warning:</strong> This operation will permanently delete demo/test data. 
              Always run a dry run first to preview what will be deleted.
            </AlertDescription>
          </Alert>

          {/* Cleanup Configuration */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Cleanup Configuration</CardTitle>
              <CardDescription>
                Configure how the cleanup operation should run
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Dry Run Mode</Label>
                  <p className="text-sm text-muted-foreground">
                    Preview what would be deleted without actually removing data
                  </p>
                </div>
                <Switch 
                  checked={dryRun} 
                  onCheckedChange={setDryRun}
                  disabled={isLoading}
                />
              </div>

              <Separator />

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <h4 className="font-medium">Tables to Clean:</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Demo/Test Users</li>
                    <li>• Sample Properties</li>
                    <li>• Demo Products</li>
                    <li>• Test Services</li>
                    <li>• Fake Transactions</li>
                    <li>• Demo Logistics Providers</li>
                    <li>• Sample Legal Requests</li>
                  </ul>
                </div>
                <div className="space-y-2">
                  <h4 className="font-medium">Detection Patterns:</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Emails containing "demo@", "test@"</li>
                    <li>• Names/titles with "sample", "demo"</li>
                    <li>• Descriptions with placeholder text</li>
                    <li>• Test transaction references</li>
                  </ul>
                </div>
              </div>

              <Button 
                onClick={handleCleanup}
                disabled={isLoading}
                variant={dryRun ? "default" : "destructive"}
                className="w-full"
              >
                {isLoading ? (
                  <>
                    <Clock className="h-4 w-4 mr-2 animate-spin" />
                    {dryRun ? 'Running Dry Run...' : 'Cleaning Up Data...'}
                  </>
                ) : (
                  <>
                    {dryRun ? (
                      <Eye className="h-4 w-4 mr-2" />
                    ) : (
                      <Trash2 className="h-4 w-4 mr-2" />
                    )}
                    {dryRun ? 'Preview Cleanup (Dry Run)' : 'Execute Cleanup'}
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Results */}
          {results && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  {results.success ? (
                    <CheckCircle className="h-5 w-5 text-green-500" />
                  ) : (
                    <AlertTriangle className="h-5 w-5 text-red-500" />
                  )}
                  Cleanup Results
                </CardTitle>
                <CardDescription>
                  {results.dryRun ? 'Preview of records that would be deleted' : 'Records that were deleted'}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {results.success ? (
                  <>
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-medium">Total Records:</span>
                          <Badge variant={results.totalDeleted > 0 ? "destructive" : "secondary"}>
                            {results.totalDeleted}
                          </Badge>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="font-medium">Run ID:</span>
                          <span className="text-sm font-mono">{results.runId}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="font-medium">Mode:</span>
                          <Badge variant={results.dryRun ? "default" : "destructive"}>
                            {results.dryRun ? 'Dry Run' : 'Production'}
                          </Badge>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <h4 className="font-medium">Breakdown by Table:</h4>
                        {Object.entries(results.deletedCounts).map(([table, count]) => (
                          <div key={table} className="flex items-center justify-between text-sm">
                            <span>{table}:</span>
                            <Badge variant={count > 0 ? "destructive" : "secondary"}>
                              {count}
                            </Badge>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                ) : (
                  <Alert>
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                      <strong>Error:</strong> {results.error}
                      {results.details && (
                        <div className="mt-2 text-sm">
                          Details: {results.details}
                        </div>
                      )}
                    </AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>
          )}

          {/* Recent Runs */}
          {recentRuns.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Recent Cleanup Runs</CardTitle>
                <CardDescription>
                  History of recent data cleanup operations
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {recentRuns.map((run) => (
                    <div key={run.id} className="flex items-center justify-between p-3 rounded-lg border">
                      <div className="flex items-center gap-3">
                        <div 
                          className={`w-3 h-3 rounded-full ${getStatusColor(run.status)}`}
                        />
                        <div>
                          <p className="font-medium">
                            {formatDate(run.started_at)}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {run.notes || 'No notes'}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <Badge variant={run.status === 'completed' ? 'default' : run.status === 'failed' ? 'destructive' : 'secondary'}>
                          {run.status}
                        </Badge>
                        {run.status === 'completed' && run.deleted_counts && (
                          <p className="text-sm text-muted-foreground mt-1">
                            {(() => {
                              if (typeof run.deleted_counts === 'object' && run.deleted_counts !== null) {
                                const total = Object.values(run.deleted_counts).reduce((sum: number, count: any) => sum + (Number(count) || 0), 0);
                                return `${total} records`;
                              }
                              return '0 records';
                            })()}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}