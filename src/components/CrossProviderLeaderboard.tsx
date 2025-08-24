import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { 
  Trophy, 
  Star, 
  Award,
  MapPin,
  Search,
  Crown,
  Shield,
  Sparkles
} from 'lucide-react';
import { useCrossProviderLeaderboard } from '@/hooks/useCrossProviderLeaderboard';

export function CrossProviderLeaderboard() {
  const {
    providers,
    loading,
    filters,
    setFilters,
    getTrustBadge,
    getRankingBadge,
    getProviderTypeLabel,
    getAvailableRegions,
    getAvailableProviderTypes
  } = useCrossProviderLeaderboard();

  const [searchTerm, setSearchTerm] = useState('');

  const regions = getAvailableRegions();
  const providerTypes = getAvailableProviderTypes();
  
  const filteredProviders = providers.filter(provider => {
    const matchesSearch = provider.provider_name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  const topProviders = filteredProviders.slice(0, 3);
  const otherProviders = filteredProviders.slice(3);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="flex items-center justify-center gap-2">
          <Crown className="w-8 h-8 text-yellow-500" />
          <h2 className="text-3xl font-bold text-foreground">Top Trusted Providers on eHomes</h2>
          <Crown className="w-8 h-8 text-yellow-500" />
        </div>
        <p className="text-muted-foreground">
          Discover the highest-rated and most trusted service providers across all categories
        </p>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search providers..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <Select value={filters.providerType} onValueChange={(value) => setFilters({ ...filters, providerType: value })}>
              <SelectTrigger>
                <SelectValue placeholder="Provider Type" />
              </SelectTrigger>
              <SelectContent>
                {providerTypes.map(type => (
                  <SelectItem key={type} value={type}>
                    {type === 'all' ? 'All Categories' : getProviderTypeLabel(type)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={filters.region} onValueChange={(value) => setFilters({ ...filters, region: value })}>
              <SelectTrigger>
                <SelectValue placeholder="Region" />
              </SelectTrigger>
              <SelectContent>
                {regions.map(region => (
                  <SelectItem key={region} value={region}>
                    {region === 'all' ? 'All Regions' : region}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={filters.limit.toString()} onValueChange={(value) => setFilters({ ...filters, limit: parseInt(value) })}>
              <SelectTrigger>
                <SelectValue placeholder="Results" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="10">Top 10</SelectItem>
                <SelectItem value="25">Top 25</SelectItem>
                <SelectItem value="50">Top 50</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-20 bg-muted rounded" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <>
          {/* Top 3 Providers - Podium Style */}
          {topProviders.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              {topProviders.map((provider, index) => {
                const rankBadge = getRankingBadge(provider.global_ranking || index + 1);
                const trustBadge = getTrustBadge(provider.trust_score);
                
                return (
                  <Card key={provider.id} className={`card-elevated relative overflow-hidden ${
                    index === 0 ? 'border-yellow-200 shadow-lg shadow-yellow-100' :
                    index === 1 ? 'border-gray-200 shadow-lg shadow-gray-100' :
                    'border-orange-200 shadow-lg shadow-orange-100'
                  }`}>
                    {provider.is_featured && (
                      <div className="absolute top-2 right-2">
                        <Sparkles className="w-5 h-5 text-yellow-500" />
                      </div>
                    )}
                    
                    <CardContent className="p-6 text-center">
                      <div className={`w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4 ${rankBadge.class}`}>
                        {rankBadge.emoji}
                      </div>
                      
                      <Avatar className="w-20 h-20 mx-auto mb-4">
                        <AvatarImage src={provider.provider_logo} alt={provider.provider_name} />
                        <AvatarFallback className="text-lg">
                          {provider.provider_name.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      
                      <h3 className="font-bold text-lg mb-2">{provider.provider_name}</h3>
                      
                      <div className="space-y-2">
                        <Badge variant="outline">
                          {getProviderTypeLabel(provider.provider_type)}
                        </Badge>
                        
                        <div className="flex items-center justify-center gap-1">
                          <Star className="w-4 h-4 text-yellow-500 fill-current" />
                          <span className="font-medium">{provider.avg_rating.toFixed(1)}</span>
                        </div>
                        
                        <Badge variant={trustBadge.variant}>
                          <Shield className="w-3 h-3 mr-1" />
                          {trustBadge.label}
                        </Badge>
                        
                        {provider.region && (
                          <div className="flex items-center justify-center gap-1 text-sm text-muted-foreground">
                            <MapPin className="w-3 h-3" />
                            <span>{provider.region}</span>
                          </div>
                        )}
                        
                        <div className="text-sm text-muted-foreground">
                          {provider.completed_transactions} completed transactions
                        </div>
                        
                        <div className="text-sm font-medium text-primary">
                          Score: {provider.weighted_score}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}

          {/* Rest of Leaderboard */}
          {otherProviders.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-primary" />
                  Complete Leaderboard
                </CardTitle>
                <CardDescription>
                  Rankings #4 and beyond
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {otherProviders.map((provider) => {
                    const rankBadge = getRankingBadge(provider.global_ranking || 0);
                    const trustBadge = getTrustBadge(provider.trust_score);
                    
                    return (
                      <div key={provider.id} className="flex items-center gap-4 p-4 rounded-lg border bg-card/50 hover:bg-card transition-colors">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${rankBadge.class}`}>
                          {rankBadge.emoji}
                        </div>
                        
                        <Avatar className="w-12 h-12">
                          <AvatarImage src={provider.provider_logo} alt={provider.provider_name} />
                          <AvatarFallback>
                            {provider.provider_name.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <h4 className="font-semibold truncate">{provider.provider_name}</h4>
                            {provider.is_featured && (
                              <Award className="w-4 h-4 text-yellow-500" />
                            )}
                          </div>
                          
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <Badge variant="outline" className="text-xs">
                              {getProviderTypeLabel(provider.provider_type)}
                            </Badge>
                            
                            <div className="flex items-center gap-1">
                              <Star className="w-3 h-3 text-yellow-500 fill-current" />
                              <span>{provider.avg_rating.toFixed(1)}</span>
                            </div>
                            
                            {provider.region && (
                              <div className="flex items-center gap-1">
                                <MapPin className="w-3 h-3" />
                                <span>{provider.region}</span>
                              </div>
                            )}
                            
                            <span>{provider.completed_transactions} transactions</span>
                          </div>
                        </div>
                        
                        <div className="text-right space-y-1">
                          <Badge variant={trustBadge.variant} className="text-xs">
                            {trustBadge.label}
                          </Badge>
                          <div className="text-sm font-medium text-primary">
                            {provider.weighted_score}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}

          {filteredProviders.length === 0 && !loading && (
            <Card>
              <CardContent className="p-12 text-center">
                <Trophy className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No providers found</h3>
                <p className="text-muted-foreground">
                  Try adjusting your search criteria to see more results.
                </p>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
}