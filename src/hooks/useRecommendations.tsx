import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface UserPreferences {
  id?: string;
  user_id: string;
  property_types: string[];
  preferred_locations: string[];
  min_price?: number;
  max_price?: number;
  bedrooms?: number;
  bathrooms?: number;
  amenities: string[];
  commute_preferences: Record<string, any>;
  lifestyle_tags: string[];
  income_range?: string;
  family_size?: number;
}

interface PropertyRecommendation {
  id: string;
  property_id: string;
  recommendation_type: string;
  confidence_score: number;
  ranking_position: number;
  property?: any; // Will join with properties table
}

interface PropertyView {
  property_id: string;
  interaction_type: 'view' | 'favorite' | 'contact' | 'skip';
  view_duration?: number;
  device_type?: string;
  referrer_source?: string;
}

export function useRecommendations() {
  const [recommendations, setRecommendations] = useState<PropertyRecommendation[]>([]);
  const [userPreferences, setUserPreferences] = useState<UserPreferences | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load user preferences and recommendations
  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Load user preferences
      const { data: preferences, error: prefError } = await supabase
        .from('user_preferences')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (prefError && prefError.code !== 'PGRST116') {
        throw prefError;
      }

      setUserPreferences(preferences as UserPreferences);

      // Load cached recommendations
      await loadRecommendations(user.id);

      // If no cached recommendations or they're expired, generate new ones
      if (!recommendations.length) {
        await generateRecommendations(user.id);
      }

    } catch (err) {
      console.error('Error loading user data:', err);
      setError(err instanceof Error ? err.message : 'Failed to load user data');
    } finally {
      setLoading(false);
    }
  };

  const loadRecommendations = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('recommendation_results')
        .select(`
          *,
          properties:property_id (*)
        `)
        .eq('user_id', userId)
        .gt('expires_at', new Date().toISOString())
        .order('ranking_position');

      if (error) throw error;
      setRecommendations(data || []);
    } catch (err) {
      console.error('Error loading recommendations:', err);
    }
  };

  const generateRecommendations = async (userId: string) => {
    try {
      // Simple rule-based recommendation algorithm
      // In production, this would call an ML service
      
      const { data: properties, error } = await supabase
        .from('properties')
        .select('*')
        .limit(20);

      if (error) throw error;

      if (!properties) return;

      // Score properties based on user preferences
      const scoredProperties = properties.map((property, index) => {
        let score = 0.5; // Base score

        if (userPreferences) {
          // Price matching
          if (userPreferences.min_price && userPreferences.max_price) {
            if (property.price >= userPreferences.min_price && property.price <= userPreferences.max_price) {
              score += 0.3;
            }
          }

          // Location matching
          if (userPreferences.preferred_locations?.some(loc => 
            property.location?.toLowerCase().includes(loc.toLowerCase())
          )) {
            score += 0.2;
          }

          // Property type matching
          if (userPreferences.property_types?.includes(property.property_type)) {
            score += 0.2;
          }

          // Bedrooms matching
          if (userPreferences.bedrooms && property.bedrooms >= userPreferences.bedrooms) {
            score += 0.1;
          }

          // Amenities matching
          if (userPreferences.amenities?.length > 0 && property.amenities?.length > 0) {
            const matchingAmenities = userPreferences.amenities.filter(amenity => 
              property.amenities.includes(amenity)
            ).length;
            score += (matchingAmenities / userPreferences.amenities.length) * 0.1;
          }
        }

        return {
          property_id: property.id,
          confidence_score: Math.min(score, 1.0),
          ranking_position: index + 1,
          recommendation_type: 'personalized'
        };
      });

      // Sort by confidence score and take top 10
      const topRecommendations = scoredProperties
        .sort((a, b) => b.confidence_score - a.confidence_score)
        .slice(0, 10)
        .map((rec, index) => ({ ...rec, ranking_position: index + 1 }));

      // Save to database
      const { error: saveError } = await supabase
        .from('recommendation_results')
        .insert(
          topRecommendations.map(rec => ({
            user_id: userId,
            property_id: rec.property_id,
            recommendation_type: rec.recommendation_type,
            confidence_score: rec.confidence_score,
            ranking_position: rec.ranking_position,
            algorithm_version: 'v1.0'
          }))
        );

      if (saveError) throw saveError;

      // Reload recommendations with property data
      await loadRecommendations(userId);

    } catch (err) {
      console.error('Error generating recommendations:', err);
      setError('Failed to generate recommendations');
    }
  };

  const updateUserPreferences = async (preferences: Partial<UserPreferences>) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('No user logged in');

      const { data, error } = await supabase
        .from('user_preferences')
        .upsert({
          user_id: user.id,
          ...preferences,
          updated_at: new Date().toISOString()
        })
        .select()
        .single();

      if (error) throw error;

      setUserPreferences(data as UserPreferences);

      // Regenerate recommendations with new preferences
      await generateRecommendations(user.id);

      return { success: true };
    } catch (err) {
      console.error('Error updating preferences:', err);
      setError(err instanceof Error ? err.message : 'Failed to update preferences');
      return { success: false, error: err instanceof Error ? err.message : 'Unknown error' };
    }
  };

  const trackPropertyView = async (viewData: PropertyView) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { error } = await supabase
        .from('property_views')
        .insert({
          user_id: user.id,
          ...viewData,
          device_type: viewData.device_type || (window.innerWidth < 768 ? 'mobile' : 'desktop'),
          referrer_source: viewData.referrer_source || document.referrer || 'direct'
        });

      if (error) throw error;

      // In production, this could trigger ML model retraining
      console.log('Property view tracked:', viewData);

    } catch (err) {
      console.error('Error tracking property view:', err);
    }
  };

  const getRecommendationsByType = (type: string) => {
    return recommendations.filter(rec => rec.recommendation_type === type);
  };

  const refreshRecommendations = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      await generateRecommendations(user.id);
    }
  };

  return {
    recommendations,
    userPreferences,
    loading,
    error,
    updateUserPreferences,
    trackPropertyView,
    getRecommendationsByType,
    refreshRecommendations,
    clearError: () => setError(null)
  };
}