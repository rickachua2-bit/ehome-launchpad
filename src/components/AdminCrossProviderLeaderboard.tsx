import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Switch } from '@/components/ui/switch';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  Trophy, 
  Star, 
  RefreshCw,
  Award,
  TrendingUp,
  Users,
  BarChart3,
  Download,
  MapPin,
  Eye,
  Crown,
  DollarSign,
  Activity
} from 'lucide-react';
import { useCrossProviderLeaderboard } from '@/hooks/useCrossProviderLeaderboard';
import { useToast } from '@/hooks/use-toast';

export function AdminCrossProviderLeaderboard() {
  const {
    providers,
    loading,
    filters,
    setFilters,
    updateLeaderboard,
    toggleFeaturedProvider,
    getProviderTypeLabel,
    getTrustBadge,
    getRankingBadge,
    getAvailableRegions,
    getAvailableProviderTypes
  } = useCrossProviderLeaderboard();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProviderType, setSelectedProviderType] = useState('all');
  const [selectedRegion, setSelectedRegion] = useState('all');
  const { toast } = useToast();

  const regions = getAvailableRegions();
  const providerTypes = getAvailableProviderTypes();
  
  const filteredProviders = providers.filter(provider => {
    const matchesSearch = provider.provider_name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = selectedProviderType === 'all' || provider.provider_type === selectedProviderType;
    const matchesRegion = selectedRegion === 'all' || provider.region === selectedRegion;
    return matchesSearch && matchesType && matchesRegion;
  });

  const stats = {
    totalProviders: providers.length,
    featuredProviders: providers.filter(p => p.is_featured).length,
    avgWeightedScore: providers.length > 0 
      ? (providers.reduce((sum, p) => sum + p.weighted_score, 0) / providers.length).toFixed(1)
      : '0.0',
    topPerformers: providers.filter(p => p.weighted_score >= 85).length,
    avgTrustScore: providers.length > 0
      ? (providers.reduce((sum, p) => sum + p.trust_score, 0) / providers.length).toFixed(1)
      : '0.0',
    totalTransactions: providers.reduce((sum, p) => sum + p.completed_transactions, 0)
  };

  const handleUpdateRankings = async () => {
    await updateLeaderboard();
    toast({
      title: "Rankings Updated",
      description: "All provider rankings have been recalculated successfully"
    });
  };

  const handleToggleFeatured = async (providerId: string, providerType: string, featured: boolean) => {
    await toggleFeaturedProvider(providerId, providerType, featured);
  };

  const exportLeaderboard = () => {
    const csvContent = [
      ['Global Rank', 'Category Rank', 'Provider Name', 'Type', 'Region', 'Trust Score', 'Rating', 'Weighted Score', 'Transactions', 'Subscription', 'Featured'],
      ...filteredProviders.map(p => [
        p.global_ranking || '',
        p.category_ranking || '',
        p.provider_name,
        getProviderTypeLabel(p.provider_type),
        p.region || '',
        p.trust_score,
        p.avg_rating,
        p.weighted_score,
        p.completed_transactions,
        p.subscription_tier,
        p.is_featured ? 'Yes' : 'No'
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'cross-provider-leaderboard.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const getProviderTypeStats = () => {
    const typeStats = providerTypes.slice(1).map(type => {
      const typeProviders = providers.filter(p => p.provider_type === type);
      return {
        type,
        count: typeProviders.length,
        avgScore: typeProviders.length > 0 
          ? (typeProviders.reduce((sum, p) => sum + p.weighted_score, 0) / typeProviders.length).toFixed(1)
          : '0.0',
        topProvider: typeProviders.sort((a, b) => b.weighted_score - a.weighted_score)[0]
      };
    });
    return typeStats;
  };

  const typeStats = getProviderTypeStats();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Cross-Provider Leaderboard Management</h2>
          <p className="text-muted-foreground">
            Manage global provider rankings across all categories and regions
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={exportLeaderboard} className="gap-2">
            <Download className="w-4 h-4" />
            Export CSV
          </Button>
          
          <Button onClick={handleUpdateRankings} disabled={loading} className="gap-2">
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Update Rankings
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-primary" />
              <div>
                <div className="text-xs text-muted-foreground">Total Providers</div>
                <div className="text-lg font-bold">{stats.totalProviders}</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Crown className="w-5 h-5 text-yellow-600" />
              <div>
                <div className="text-xs text-muted-foreground">Featured</div>
                <div className="text-lg font-bold">{stats.featuredProviders}</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Star className="w-5 h-5 text-yellow-500" />
              <div>
                <div className="text-xs text-muted-foreground">Avg Score</div>
                <div className="text-lg font-bold">{stats.avgWeightedScore}</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-green-600" />
              <div>
                <div className="text-xs text-muted-foreground">Top Performers</div>
                <div className="text-lg font-bold">{stats.topPerformers}</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-purple-600" />
              <div>
                <div className="text-xs text-muted-foreground">Avg Trust</div>
                <div className="text-lg font-bold">{stats.avgTrustScore}</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-blue-600" />
              <div>
                <div className="text-xs text-muted-foreground">Total Transactions</div>
                <div className="text-lg font-bold">{stats.totalTransactions.toLocaleString()}</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Provider Type Statistics */}
      <Card>
        <CardHeader>
          <CardTitle>Category Performance</CardTitle>
          <CardDescription>
            Performance breakdown by provider category
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {typeStats.map(stat => (
              <div key={stat.type} className="p-4 border rounded-lg bg-card/50">
                <h4 className="font-medium">{getProviderTypeLabel(stat.type)}</h4>
                <div className="mt-2 space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Count:</span>
                    <span className="font-medium">{stat.count}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Avg Score:</span>
                    <span className="font-medium">{stat.avgScore}</span>
                  </div>
                  {stat.topProvider && (
                    <div className="pt-2 border-t">
                      <div className="text-xs text-muted-foreground">Top Provider:</div>
                      <div className="font-medium text-xs">{stat.topProvider.provider_name}</div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <Input
                placeholder="Search providers..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="max-w-sm"
              />
            </div>
            
            <Select value={selectedProviderType} onValueChange={setSelectedProviderType}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Provider type" />
              </SelectTrigger>
              <SelectContent>
                {providerTypes.map(type => (
                  <SelectItem key={type} value={type}>
                    {type === 'all' ? 'All Categories' : getProviderTypeLabel(type)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={selectedRegion} onValueChange={setSelectedRegion}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Select region" />
              </SelectTrigger>
              <SelectContent>
                {regions.map(region => (
                  <SelectItem key={region} value={region}>
                    {region === 'all' ? 'All Regions' : region}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Leaderboard Table */}
      <Card>
        <CardHeader>
          <CardTitle>Cross-Provider Rankings</CardTitle>
          <CardDescription>
            Manage provider positions and featured status across all categories
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-20">Global Rank</TableHead>
                <TableHead className="w-20">Category</TableHead>
                <TableHead>Provider</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Region</TableHead>
                <TableHead>Trust Score</TableHead>
                <TableHead>Rating</TableHead>
                <TableHead>Weighted Score</TableHead>
                <TableHead>Transactions</TableHead>
                <TableHead>Featured</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProviders.map((provider) => {
                const trustBadge = getTrustBadge(provider.trust_score);
                const globalRankBadge = getRankingBadge(provider.global_ranking || 0);
                const categoryRankBadge = getRankingBadge(provider.category_ranking || 0);
                
                return (
                  <TableRow key={provider.id}>
                    <TableCell>
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${globalRankBadge.class}`}>
                        {globalRankBadge.emoji}
                      </div>
                    </TableCell>

                    <TableCell>
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${categoryRankBadge.class}`}>
                        #{provider.category_ranking}
                      </div>
                    </TableCell>
                    
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Avatar className="w-8 h-8">
                          <AvatarImage src={provider.provider_logo} alt={provider.provider_name} />
                          <AvatarFallback className="text-xs">
                            {provider.provider_name.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-medium text-sm">{provider.provider_name}</div>
                          {provider.is_featured && (
                            <Badge variant="secondary" className="text-xs">
                              <Crown className="w-3 h-3 mr-1" />
                              Featured
                            </Badge>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    
                    <TableCell>
                      <Badge variant="outline" className="text-xs">
                        {getProviderTypeLabel(provider.provider_type)}
                      </Badge>
                    </TableCell>
                    
                    <TableCell>
                      {provider.region ? (
                        <div className="flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-muted-foreground" />
                          <span className="text-sm">{provider.region}</span>
                        </div>
                      ) : (
                        <span className="text-sm text-muted-foreground">-</span>
                      )}
                    </TableCell>
                    
                    <TableCell>
                      <Badge variant={trustBadge.variant} className="text-xs">
                        {provider.trust_score}
                      </Badge>
                    </TableCell>
                    
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Star className="w-3 h-3 text-yellow-500 fill-current" />
                        <span className="text-sm">{provider.avg_rating.toFixed(1)}</span>
                      </div>
                    </TableCell>
                    
                    <TableCell>
                      <span className="font-mono text-sm">{provider.weighted_score}</span>
                    </TableCell>
                    
                    <TableCell>
                      <span className="text-sm">{provider.completed_transactions}</span>
                    </TableCell>
                    
                    <TableCell>
                      <Switch
                        checked={provider.is_featured}
                        onCheckedChange={(checked) => handleToggleFeatured(provider.provider_id, provider.provider_type, checked)}
                      />
                    </TableCell>
                    
                    <TableCell>
                      <Button variant="ghost" size="sm" className="gap-1">
                        <Eye className="w-3 h-3" />
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}