import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { 
  TrendingUp, 
  Users, 
  Target, 
  Calendar,
  BarChart3,
  PieChart
} from 'lucide-react';
import { CRMAnalytics as CRMAnalyticsType } from '@/hooks/useCRM';

interface CRMAnalyticsProps {
  analytics: CRMAnalyticsType | null;
}

export function CRMAnalytics({ analytics }: CRMAnalyticsProps) {
  if (!analytics) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading analytics...</p>
        </div>
      </div>
    );
  }

  const stageNames = {
    new: 'New Leads',
    contacted: 'Contacted',
    inspection_scheduled: 'Inspection Scheduled',
    negotiation: 'Negotiation',
    closed: 'Closed Won',
    lost: 'Closed Lost',
  };

  const stageColors = {
    new: 'bg-blue-500',
    contacted: 'bg-yellow-500',
    inspection_scheduled: 'bg-purple-500',
    negotiation: 'bg-orange-500',
    closed: 'bg-green-500',
    lost: 'bg-red-500',
  };

  const totalActiveLeads = Object.entries(analytics.pipelineBreakdown)
    .filter(([stage]) => stage !== 'closed' && stage !== 'lost')
    .reduce((sum, [, count]) => sum + count, 0);

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-0 shadow-md bg-gradient-to-br from-primary/5 to-primary/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Leads</CardTitle>
            <Users className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.totalLeads}</div>
            <p className="text-xs text-muted-foreground">
              {analytics.newLeadsThisMonth} new this month
            </p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-md bg-gradient-to-br from-green-500/5 to-green-500/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.conversionRate.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">
              {analytics.pipelineBreakdown.closed || 0} closed deals
            </p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-md bg-gradient-to-br from-blue-500/5 to-blue-500/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Pipeline</CardTitle>
            <Target className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalActiveLeads}</div>
            <p className="text-xs text-muted-foreground">
              Leads in active stages
            </p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-md bg-gradient-to-br from-purple-500/5 to-purple-500/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Upcoming Inspections</CardTitle>
            <Calendar className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.upcomingInspections}</div>
            <p className="text-xs text-muted-foreground">
              Scheduled this week
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Pipeline Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Pipeline Breakdown
            </CardTitle>
            <CardDescription>
              Distribution of leads across pipeline stages
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {Object.entries(analytics.pipelineBreakdown).map(([stage, count]) => {
              const percentage = analytics.totalLeads > 0 ? (count / analytics.totalLeads) * 100 : 0;
              return (
                <div key={stage} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className={`w-3 h-3 rounded-full ${stageColors[stage as keyof typeof stageColors]}`} />
                      <span className="text-sm font-medium">
                        {stageNames[stage as keyof typeof stageNames]}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">
                        {count} leads
                      </span>
                      <Badge variant="outline" className="text-xs">
                        {percentage.toFixed(1)}%
                      </Badge>
                    </div>
                  </div>
                  <Progress value={percentage} className="h-2" />
                </div>
              );
            })}
          </CardContent>
        </Card>

        {/* Lead Sources */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PieChart className="h-5 w-5" />
              Top Lead Sources
            </CardTitle>
            <CardDescription>
              Where your leads are coming from
            </CardDescription>
          </CardHeader>
          <CardContent>
            {analytics.topSources.length > 0 ? (
              <div className="space-y-4">
                {analytics.topSources.map((source, index) => {
                  const percentage = analytics.totalLeads > 0 ? (source.count / analytics.totalLeads) * 100 : 0;
                  return (
                    <div key={source.source} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium capitalize">
                            {source.source}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-muted-foreground">
                            {source.count} leads
                          </span>
                          <Badge variant="outline" className="text-xs">
                            {percentage.toFixed(1)}%
                          </Badge>
                        </div>
                      </div>
                      <Progress value={percentage} className="h-2" />
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <PieChart className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No lead source data available</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Performance Insights */}
      <Card>
        <CardHeader>
          <CardTitle>Performance Insights</CardTitle>
          <CardDescription>
            Key insights based on your CRM data
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="p-4 bg-muted/30 rounded-lg">
              <h4 className="font-medium text-sm mb-1">Win Rate</h4>
              <p className="text-2xl font-bold text-green-600">
                {analytics.conversionRate.toFixed(1)}%
              </p>
              <p className="text-xs text-muted-foreground">
                {analytics.pipelineBreakdown.closed} of {analytics.totalLeads} leads converted
              </p>
            </div>

            <div className="p-4 bg-muted/30 rounded-lg">
              <h4 className="font-medium text-sm mb-1">Active Pipeline Value</h4>
              <p className="text-2xl font-bold text-blue-600">
                {totalActiveLeads}
              </p>
              <p className="text-xs text-muted-foreground">
                Leads in progress
              </p>
            </div>

            <div className="p-4 bg-muted/30 rounded-lg">
              <h4 className="font-medium text-sm mb-1">Monthly Growth</h4>
              <p className="text-2xl font-bold text-primary">
                +{analytics.newLeadsThisMonth}
              </p>
              <p className="text-xs text-muted-foreground">
                New leads this month
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}