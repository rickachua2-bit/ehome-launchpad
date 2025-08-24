import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  Star, 
  Trophy, 
  Shield, 
  Truck, 
  MapPin, 
  CheckCircle,
  Award,
  Filter,
  Eye
} from 'lucide-react';
import { useLogisticsLeaderboard } from '@/hooks/useLogisticsLeaderboard';

interface LogisticsLeaderboardProps {
  viewMode?: 'user' | 'provider' | 'admin';
  providerId?: string;
}

export function LogisticsLeaderboard({ viewMode = 'user', providerId }: LogisticsLeaderboardProps) {
  const {
    providers,
    loading,
    filters,
    setFilters,
    getAvailableRegions,
    getTrustBadge,
    getRankingBadge
  } = useLogisticsLeaderboard();

  const [showFilters, setShowFilters] = useState(false);
  const regions = getAvailableRegions();

  if (loading) {
    return (
      <div className="grid gap-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="h-20 bg-muted rounded"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const featuredProviders = providers.filter(p => p.is_featured).slice(0, 3);
  const regularProviders = providers.filter(p => !p.is_featured);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Top Logistics Providers</h2>
          <p className="text-muted-foreground">
            Ranked by trust score (50%), ratings (30%), and performance (20%)
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowFilters(!showFilters)}
            className="gap-2"
          >
            <Filter className="w-4 h-4" />
            Filters
          </Button>
          
          {viewMode === 'user' && (
            <Button variant="outline" size="sm" className="gap-2">
              <Eye className="w-4 h-4" />
              View All
            </Button>
          )}
        </div>
      </div>

      {/* Filter Controls */}
      {showFilters && (
        <Card>
          <CardContent className="p-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Region</label>
                <Select value={filters.region} onValueChange={(value) => setFilters(prev => ({ ...prev, region: value }))}>
                  <SelectTrigger>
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
              
              <div>
                <label className="text-sm font-medium mb-2 block">Provider Type</label>
                <Select value={filters.providerType} onValueChange={(value) => setFilters(prev => ({ ...prev, providerType: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Providers</SelectItem>
                    <SelectItem value="verified">Verified Only</SelectItem>
                    <SelectItem value="premium">Premium Members</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <label className="text-sm font-medium mb-2 block">Show Results</label>
                <Select value={filters.limit.toString()} onValueChange={(value) => setFilters(prev => ({ ...prev, limit: parseInt(value) }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Results to show" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="5">Top 5</SelectItem>
                    <SelectItem value="10">Top 10</SelectItem>
                    <SelectItem value="20">Top 20</SelectItem>
                    <SelectItem value="50">Top 50</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Featured Providers */}
      {featuredProviders.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-primary" />
            <h3 className="text-lg font-semibold">Editor's Pick</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {featuredProviders.map((provider) => {
              const trustBadge = getTrustBadge(provider.trust_score);
              const rankBadge = getRankingBadge(provider.ranking_position);
              
              return (
                <Card key={provider.id} className="border-primary/20 bg-gradient-to-br from-primary/5 to-background">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-12 w-12">
                          <AvatarImage src={provider.logo_url} alt={provider.company_name} />
                          <AvatarFallback>
                            <Truck className="w-6 h-6" />
                          </AvatarFallback>
                        </Avatar>
                        
                        <div>
                          <h4 className="font-semibold text-foreground">{provider.company_name}</h4>
                          <div className="flex items-center gap-1 mt-1">
                            <Star className="w-4 h-4 text-yellow-500 fill-current" />
                            <span className="text-sm text-muted-foreground">
                              {provider.avg_rating.toFixed(1)}
                            </span>
                          </div>
                        </div>
                      </div>
                      
                      <div className={`px-2 py-1 rounded-full text-xs font-medium ${rankBadge.class}`}>
                        {rankBadge.emoji}
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Trust Score</span>
                        <Badge variant={trustBadge.variant}>{trustBadge.label}</Badge>
                      </div>
                      
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Deliveries</span>
                        <span className="font-medium">{provider.completed_deliveries}</span>
                      </div>
                      
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">On-time Rate</span>
                        <span className="font-medium">
                          {provider.total_bookings > 0 
                            ? Math.round((provider.on_time_deliveries / provider.total_bookings) * 100)
                            : 0
                          }%
                        </span>
                      </div>
                      
                      {provider.is_verified && (
                        <div className="flex items-center gap-1 text-sm text-green-600">
                          <CheckCircle className="w-4 h-4" />
                          <span>Verified Provider</span>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* Regular Leaderboard */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Trophy className="w-5 h-5 text-primary" />
          <h3 className="text-lg font-semibold">Leaderboard</h3>
        </div>
        
        <div className="space-y-3">
          {regularProviders.map((provider, index) => {
            const trustBadge = getTrustBadge(provider.trust_score);
            const rankBadge = getRankingBadge(provider.ranking_position);
            const isTop3 = provider.ranking_position <= 3;
            
            return (
              <Card 
                key={provider.id} 
                className={`transition-all hover:shadow-md ${
                  isTop3 ? 'border-primary/30 bg-gradient-to-r from-primary/5 to-background' : ''
                }`}
              >
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${rankBadge.class}`}>
                        {rankBadge.emoji}
                      </div>
                      
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={provider.logo_url} alt={provider.company_name} />
                        <AvatarFallback>
                          <Truck className="w-5 h-5" />
                        </AvatarFallback>
                      </Avatar>
                      
                      <div>
                        <h4 className="font-semibold text-foreground">{provider.company_name}</h4>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Star className="w-4 h-4 text-yellow-500 fill-current" />
                            <span>{provider.avg_rating.toFixed(1)}</span>
                          </div>
                          
                          <div className="flex items-center gap-1">
                            <MapPin className="w-4 h-4" />
                            <span>{provider.main_region || 'Multiple'}</span>
                          </div>
                          
                          <span>{provider.completed_deliveries} deliveries</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Badge variant={trustBadge.variant} className="text-xs">
                        <Shield className="w-3 h-3 mr-1" />
                        {trustBadge.label}
                      </Badge>
                      
                      {provider.is_verified && (
                        <Badge variant="secondary" className="text-xs">
                          <CheckCircle className="w-3 h-3 mr-1" />
                          Verified
                        </Badge>
                      )}
                      
                      {provider.subscription_tier === 'premium' && (
                        <Badge variant="outline" className="text-xs text-purple-600 border-purple-200">
                          Premium
                        </Badge>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}