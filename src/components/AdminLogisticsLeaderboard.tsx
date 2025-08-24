import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Switch } from '@/components/ui/switch';
import { 
  Trophy, 
  Star, 
  RefreshCw, 
  Settings, 
  Award,
  TrendingUp,
  Users,
  BarChart3,
  Filter,
  Download,
  MapPin,
  Eye
} from 'lucide-react';
import { useLogisticsLeaderboard } from '@/hooks/useLogisticsLeaderboard';
import { useToast } from '@/hooks/use-toast';

export function AdminLogisticsLeaderboard() {
  const {
    providers,
    loading,
    filters,
    setFilters,
    updateRankings,
    toggleFeaturedProvider,
    getAvailableRegions,
    getTrustBadge,
    getRankingBadge
  } = useLogisticsLeaderboard();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('all');
  const { toast } = useToast();

  const regions = getAvailableRegions();
  
  const filteredProviders = providers.filter(provider => {
    const matchesSearch = provider.company_name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRegion = selectedRegion === 'all' || provider.main_region === selectedRegion;
    return matchesSearch && matchesRegion;
  });

  const stats = {
    totalProviders: providers.length,
    featuredProviders: providers.filter(p => p.is_featured).length,
    avgRating: providers.length > 0 
      ? (providers.reduce((sum, p) => sum + p.avg_rating, 0) / providers.length).toFixed(1)
      : '0.0',
    topPerformers: providers.filter(p => p.weighted_score >= 85).length
  };

  const handleUpdateRankings = async () => {
    await updateRankings();
    toast({
      title: "Rankings Updated",
      description: "All provider rankings have been recalculated successfully"
    });
  };

  const handleToggleFeatured = async (providerId: string, featured: boolean) => {
    await toggleFeaturedProvider(providerId, featured);
  };

  const exportLeaderboard = () => {
    const csvContent = [
      ['Rank', 'Company', 'Region', 'Trust Score', 'Rating', 'Weighted Score', 'Deliveries', 'Featured'],
      ...filteredProviders.map(p => [
        p.ranking_position,
        p.company_name,
        p.main_region || '',
        p.trust_score,
        p.avg_rating,
        p.weighted_score,
        p.completed_deliveries,
        p.is_featured ? 'Yes' : 'No'
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'logistics-leaderboard.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Logistics Leaderboard Management</h2>
          <p className="text-muted-foreground">
            Manage provider rankings, featured providers, and leaderboard settings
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
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                <Users className="w-6 h-6 text-primary" />
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Total Providers</div>
                <div className="text-2xl font-bold">{stats.totalProviders}</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
                <Award className="w-6 h-6 text-yellow-600" />
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Featured</div>
                <div className="text-2xl font-bold">{stats.featuredProviders}</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <Star className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Avg Rating</div>
                <div className="text-2xl font-bold">{stats.avgRating}</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Top Performers</div>
                <div className="text-2xl font-bold">{stats.topPerformers}</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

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
          <CardTitle>Provider Rankings</CardTitle>
          <CardDescription>
            Manage provider positions and featured status
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16">Rank</TableHead>
                <TableHead>Provider</TableHead>
                <TableHead>Region</TableHead>
                <TableHead>Trust Score</TableHead>
                <TableHead>Rating</TableHead>
                <TableHead>Weighted Score</TableHead>
                <TableHead>Deliveries</TableHead>
                <TableHead>Featured</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProviders.map((provider) => {
                const trustBadge = getTrustBadge(provider.trust_score);
                const rankBadge = getRankingBadge(provider.ranking_position);
                
                return (
                  <TableRow key={provider.id}>
                    <TableCell>
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${rankBadge.class}`}>
                        {rankBadge.emoji}
                      </div>
                    </TableCell>
                    
                    <TableCell>
                      <div>
                        <div className="font-medium">{provider.company_name}</div>
                        <div className="text-sm text-muted-foreground">
                          {provider.service_areas.join(', ')}
                        </div>
                      </div>
                    </TableCell>
                    
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <MapPin className="w-4 h-4 text-muted-foreground" />
                        <span>{provider.main_region || 'Multiple'}</span>
                      </div>
                    </TableCell>
                    
                    <TableCell>
                      <Badge variant={trustBadge.variant}>
                        {provider.trust_score}
                      </Badge>
                    </TableCell>
                    
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 text-yellow-500 fill-current" />
                        <span>{provider.avg_rating.toFixed(1)}</span>
                      </div>
                    </TableCell>
                    
                    <TableCell>
                      <span className="font-mono">{provider.weighted_score}</span>
                    </TableCell>
                    
                    <TableCell>{provider.completed_deliveries}</TableCell>
                    
                    <TableCell>
                      <Switch
                        checked={provider.is_featured}
                        onCheckedChange={(checked) => handleToggleFeatured(provider.id, checked)}
                      />
                    </TableCell>
                    
                    <TableCell>
                      <Button variant="ghost" size="sm" className="gap-1">
                        <Eye className="w-4 h-4" />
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