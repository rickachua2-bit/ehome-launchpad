import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Download, 
  Mail, 
  Calendar, 
  TrendingUp, 
  AlertTriangle,
  CheckCircle,
  FileText,
  MoreHorizontal
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useCustomAuth } from '@/hooks/useCustomAuth';
import { toast } from 'sonner';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface MonthlyStatement {
  id: string;
  statement_month: number;
  statement_year: number;
  total_earnings: number;
  net_earnings: number;
  platform_commission_paid: number;
  active_rent_to_own_contracts: number;
  active_pay_to_own_contracts: number;
  users_with_missed_payments: number;
  users_with_late_payments: number;
  trust_badge_level: string;
  generation_status: string;
  email_sent: boolean;
  email_sent_at: string | null;
  created_at: string;
}

export const DeveloperStatementsOverview = () => {
  const { user } = useCustomAuth();
  const [statements, setStatements] = useState<MonthlyStatement[]>([]);
  const [loading, setLoading] = useState(true);
  const [generatingStatement, setGeneratingStatement] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      fetchStatements();
    }
  }, [user]);

  const fetchStatements = async () => {
    try {
      const { data, error } = await supabase
        .from('developer_monthly_statements')
        .select('*')
        .eq('developer_id', user?.id)
        .order('statement_year', { ascending: false })
        .order('statement_month', { ascending: false });

      if (error) throw error;
      setStatements(data || []);
    } catch (error) {
      console.error('Error fetching statements:', error);
      toast.error('Failed to load statements');
    } finally {
      setLoading(false);
    }
  };

  const generateStatement = async (month: number, year: number) => {
    const key = `${year}-${month}`;
    setGeneratingStatement(key);

    try {
      const { data, error } = await supabase.functions.invoke('generate-developer-statement', {
        body: {
          developerId: user?.id,
          month,
          year,
          forceRegenerate: false
        }
      });

      if (error) throw error;

      toast.success('Statement generated successfully');
      fetchStatements();
    } catch (error) {
      console.error('Error generating statement:', error);
      toast.error('Failed to generate statement');
    } finally {
      setGeneratingStatement(null);
    }
  };

  const sendStatementEmail = async (statementId: string) => {
    try {
      const { data, error } = await supabase.functions.invoke('send-developer-statement', {
        body: {
          statementId,
          developerId: user?.id
        }
      });

      if (error) throw error;

      toast.success('Statement sent to your email');
      fetchStatements();
    } catch (error) {
      console.error('Error sending statement:', error);
      toast.error('Failed to send statement');
    }
  };

  const downloadCSV = (statement: MonthlyStatement) => {
    const csvContent = generateCSVContent(statement);
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `eHomes-Statement-${statement.statement_year}-${String(statement.statement_month).padStart(2, '0')}.csv`;
    link.click();
    window.URL.revokeObjectURL(url);
  };

  const generateCSVContent = (statement: MonthlyStatement): string => {
    const monthNames = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];

    return `eHomes Developer Statement - ${monthNames[statement.statement_month - 1]} ${statement.statement_year}

EARNINGS SUMMARY
Total Earnings,₦${statement.total_earnings.toLocaleString()}
Platform Commission,₦${statement.platform_commission_paid.toLocaleString()}
Net Earnings,₦${statement.net_earnings.toLocaleString()}

CONTRACTS OVERVIEW
Rent-to-Own Contracts,${statement.active_rent_to_own_contracts}
Pay-to-Own Contracts,${statement.active_pay_to_own_contracts}

ISSUES SUMMARY
Missed Payments,${statement.users_with_missed_payments}
Late Payments,${statement.users_with_late_payments}

TRUST BADGE
Badge Level,${statement.trust_badge_level.toUpperCase()}

Generated on ${new Date().toLocaleDateString()}`;
  };

  const getStatusBadge = (status: string, emailSent: boolean) => {
    if (status === 'completed') {
      return (
        <div className="flex items-center gap-2">
          <Badge variant="default" className="bg-success text-success-foreground">
            <CheckCircle className="w-3 h-3 mr-1" />
            Ready
          </Badge>
          {emailSent && (
            <Badge variant="outline" className="text-xs">
              <Mail className="w-3 h-3 mr-1" />
              Sent
            </Badge>
          )}
        </div>
      );
    }
    if (status === 'generating') {
      return (
        <Badge variant="secondary">
          Generating...
        </Badge>
      );
    }
    return (
      <Badge variant="destructive">
        <AlertTriangle className="w-3 h-3 mr-1" />
        Failed
      </Badge>
    );
  };

  const getCurrentMonth = () => {
    const now = new Date();
    return {
      month: now.getMonth() + 1,
      year: now.getFullYear()
    };
  };

  const getPreviousMonth = () => {
    const now = new Date();
    const prevMonth = now.getMonth() === 0 ? 12 : now.getMonth();
    const year = now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear();
    return { month: prevMonth, year };
  };

  if (loading) {
    return (
      <div className="grid gap-4">
        <div className="h-32 bg-muted animate-pulse rounded-lg" />
        <div className="h-64 bg-muted animate-pulse rounded-lg" />
      </div>
    );
  }

  const { month: currentMonth, year: currentYear } = getCurrentMonth();
  const { month: lastMonth, year: lastYear } = getPreviousMonth();
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start">
        <div>
          <h2 className="text-2xl font-bold">Monthly Statements</h2>
          <p className="text-muted-foreground">
            Download your earnings reports and account statements
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={() => generateStatement(lastMonth, lastYear)}
            disabled={generatingStatement === `${lastYear}-${lastMonth}`}
            variant="outline"
          >
            <FileText className="w-4 h-4 mr-2" />
            Generate {monthNames[lastMonth - 1]} Statement
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      {statements.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Last Month Earnings</p>
                  <p className="text-2xl font-bold text-success">
                    ₦{statements[0]?.net_earnings?.toLocaleString() || '0'}
                  </p>
                </div>
                <TrendingUp className="w-8 h-8 text-success" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Active Contracts</p>
                  <p className="text-2xl font-bold">
                    {(statements[0]?.active_rent_to_own_contracts || 0) + 
                     (statements[0]?.active_pay_to_own_contracts || 0)}
                  </p>
                </div>
                <FileText className="w-8 h-8 text-primary" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Issues to Address</p>
                  <p className="text-2xl font-bold text-destructive">
                    {(statements[0]?.users_with_missed_payments || 0) + 
                     (statements[0]?.users_with_late_payments || 0)}
                  </p>
                </div>
                <AlertTriangle className="w-8 h-8 text-destructive" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Statements Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Statement History
          </CardTitle>
        </CardHeader>
        <CardContent>
          {statements.length === 0 ? (
            <div className="text-center py-8">
              <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Statements Available</h3>
              <p className="text-muted-foreground mb-4">
                Generate your first monthly statement to get started
              </p>
              <Button
                onClick={() => generateStatement(lastMonth, lastYear)}
                disabled={generatingStatement === `${lastYear}-${lastMonth}`}
              >
                <FileText className="w-4 h-4 mr-2" />
                Generate {monthNames[lastMonth - 1]} Statement
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Period</TableHead>
                  <TableHead>Net Earnings</TableHead>
                  <TableHead>Commission Paid</TableHead>
                  <TableHead>Issues</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {statements.map((statement) => (
                  <TableRow key={statement.id}>
                    <TableCell>
                      <div className="font-medium">
                        {monthNames[statement.statement_month - 1]} {statement.statement_year}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Generated {new Date(statement.created_at).toLocaleDateString()}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="font-medium text-success">
                        ₦{statement.net_earnings.toLocaleString()}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-muted-foreground">
                        ₦{statement.platform_commission_paid.toLocaleString()}
                      </div>
                    </TableCell>
                    <TableCell>
                      {statement.users_with_missed_payments + statement.users_with_late_payments > 0 ? (
                        <Badge variant="destructive">
                          {statement.users_with_missed_payments + statement.users_with_late_payments} issues
                        </Badge>
                      ) : (
                        <Badge variant="secondary">None</Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      {getStatusBadge(statement.generation_status, statement.email_sent)}
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => downloadCSV(statement)}>
                            <Download className="w-4 h-4 mr-2" />
                            Download CSV
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => sendStatementEmail(statement.id)}>
                            <Mail className="w-4 h-4 mr-2" />
                            Email Statement
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
};