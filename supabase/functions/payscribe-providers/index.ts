import { serve } from "https://deno.land/std@0.190.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('Fetching Payscribe service providers...');

    const providers: any[] = [];
    
    // Define service types to fetch
    const serviceTypes = [
      'electricity',
      'cable',
      'internet',
      'data',
      'airtime',
      'water',
      'betting',
      'education',
      'insurance'
    ];

    // Fetch variations for each service type
    for (const serviceType of serviceTypes) {
      try {
        console.log(`Fetching ${serviceType} providers...`);
        
        const payscribeResponse = await fetch('https://api.payscribe.ng/api/v1/bills/variations', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${Deno.env.get('PAYSCRIBE_API_KEY')}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            service_type: serviceType
          }),
        });

        if (!payscribeResponse.ok) {
          console.warn(`Failed to fetch ${serviceType}: ${payscribeResponse.statusText}`);
          continue;
        }

        const payscribeData = await payscribeResponse.json();
        
        if (payscribeData.status === 'success' && payscribeData.data && Array.isArray(payscribeData.data)) {
          payscribeData.data.forEach((provider: any) => {
            providers.push({
              id: provider.service_code || provider.code,
              providerName: provider.name || provider.service_name,
              utilityType: mapServiceType(serviceType),
              serviceCode: provider.service_code || provider.code,
              apiIntegration: 'payscribe',
              status: provider.available !== false ? 'active' : 'inactive',
              apiStatus: provider.available !== false ? 'connected' : 'disconnected',
              minAmount: provider.minimum_amount || 0,
              maxAmount: provider.maximum_amount || null,
              serviceType: serviceType,
              variationCodes: provider.variations || [],
              convenienceFee: provider.convenience_fee || 0,
              lastSync: new Date().toISOString(),
              metadata: provider
            });
          });
        }
      } catch (serviceError) {
        console.warn(`Error fetching ${serviceType}:`, serviceError);
        // Continue with other service types
      }
    }

    console.log(`Fetched ${providers.length} providers from Payscribe`);

    return new Response(
      JSON.stringify({
        success: true,
        providers,
        total: providers.length,
        lastSync: new Date().toISOString()
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200
      }
    );

  } catch (error) {
    console.error('Error fetching Payscribe providers:', error);
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message,
        providers: []
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500
      }
    );
  }
});

function mapServiceType(payscribeType: string): string {
  const typeMap: Record<string, string> = {
    'electricity': 'electricity',
    'cable': 'cable_tv',
    'cable_tv': 'cable_tv',
    'internet': 'internet',
    'data': 'internet',
    'airtime': 'internet',
    'water': 'water',
    'betting': 'betting',
    'education': 'education',
    'insurance': 'insurance'
  };
  
  return typeMap[payscribeType.toLowerCase()] || payscribeType.toLowerCase();
}
