import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.38.4";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface CalculateFeesRequest {
  service_type: 'document_preparation' | 'document_verification';
  document_type: string;
  document_count: number;
}

interface PricingConfig {
  id: string;
  service_type: string;
  name: string;
  category: string;
  base_price: number;
  description: string | null;
  is_active: boolean;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? ''
    );

    const { service_type, document_type, document_count = 1 }: CalculateFeesRequest = await req.json();

    console.log('Calculating fees for:', { service_type, document_type, document_count });

    // Fetch active pricing configurations for this service type
    const { data: pricingConfigs, error: pricingError } = await supabase
      .from('legal_services_pricing')
      .select('*')
      .eq('service_type', service_type)
      .eq('is_active', true)
      .order('base_price');

    if (pricingError) {
      console.error('Error fetching pricing:', pricingError);
      throw pricingError;
    }

    if (!pricingConfigs || pricingConfigs.length === 0) {
      // Return default pricing if no config found
      const defaultPricing = [
        {
          tier: 'basic',
          name: 'Basic',
          base_price: 25000,
          total_price: 25000,
          platform_fee: 0,
          description: 'Simple document check or basic preparation',
          features: [
            'Single document review/preparation',
            'Basic legal compliance check',
            '48-hour turnaround',
            'Email support'
          ]
        },
        {
          tier: 'standard',
          name: 'Standard',
          base_price: 50000,
          total_price: 50000,
          platform_fee: 0,
          description: 'Multiple documents or deeper verification',
          features: [
            'Up to 3 documents',
            'Comprehensive verification',
            'Legal opinion included',
            '24-hour turnaround',
            'Phone & email support'
          ]
        },
        {
          tier: 'premium',
          name: 'Premium',
          base_price: 100000,
          total_price: 100000,
          platform_fee: 0,
          description: 'Full verification + legal document drafting',
          features: [
            'Unlimited documents',
            'Full legal verification & drafting',
            'Court-ready documentation',
            'Express 12-hour turnaround',
            'Dedicated legal advisor',
            'Legal consultation included'
          ]
        }
      ];

      return new Response(
        JSON.stringify({
          success: true,
          pricing: defaultPricing,
          message: 'Using default pricing configuration'
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Calculate pricing for each tier
    const pricing = pricingConfigs.map((config: PricingConfig) => {
      const basePrice = config.base_price * document_count;
      const platformFee = 0; // No platform fee for now
      const totalPrice = basePrice + platformFee;

      // Extract tier from name (basic, standard, premium)
      const tier = config.name.toLowerCase();

      // Define features based on tier or use description
      let features: string[] = [];
      let description = config.description || '';

      switch (tier) {
        case 'basic':
          description = description || 'Simple document check or basic preparation';
          features = [
            'Single document review/preparation',
            'Basic legal compliance check',
            '48-hour turnaround',
            'Email support'
          ];
          break;
        case 'standard':
          description = description || 'Multiple documents or deeper verification';
          features = [
            'Up to 3 documents',
            'Comprehensive verification',
            'Legal opinion included',
            '24-hour turnaround',
            'Phone & email support'
          ];
          break;
        case 'premium':
          description = description || 'Full verification + legal document drafting';
          features = [
            'Unlimited documents',
            'Full legal verification & drafting',
            'Court-ready documentation',
            'Express 12-hour turnaround',
            'Dedicated legal advisor',
            'Legal consultation included'
          ];
          break;
        default:
          features = ['Professional service', 'Expert review', 'Quality assurance'];
      }

      return {
        tier,
        name: config.name,
        base_price: basePrice,
        platform_fee: platformFee,
        total_price: totalPrice,
        description,
        features
      };
    });

    console.log('Calculated pricing:', pricing);

    return new Response(
      JSON.stringify({
        success: true,
        pricing,
        service_type,
        document_type,
        document_count
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in calculate-legal-fees:', error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message || 'Failed to calculate fees'
      }),
      { 
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});