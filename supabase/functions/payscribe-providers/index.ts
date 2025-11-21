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

    // Fetch all service categories from Payscribe
    const payscribeResponse = await fetch('https://api.payscribe.ng/api/v1/bills/services', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${Deno.env.get('PAYSCRIBE_API_KEY')}`,
        'Content-Type': 'application/json',
      },
    });

    if (!payscribeResponse.ok) {
      throw new Error(`Payscribe API error: ${payscribeResponse.statusText}`);
    }

    const payscribeData = await payscribeResponse.json();
    console.log('Payscribe API response received');

    // Transform Payscribe data to our format
    const providers: any[] = [];
    
    if (payscribeData.status === 'success' && payscribeData.data) {
      const services = payscribeData.data;
      
      // Process each service category
      Object.keys(services).forEach(serviceType => {
        const serviceProviders = services[serviceType];
        
        if (Array.isArray(serviceProviders)) {
          serviceProviders.forEach((provider: any) => {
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
      });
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
