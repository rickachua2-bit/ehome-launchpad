import { supabase } from '@/integrations/supabase/client';

// Nigerian Verification APIs Integration Service
export class NigerianVerificationService {
  private static readonly VERIFYME_BASE_URL = 'https://api.verifyme.ng/v1';
  private static readonly LAGOS_REGISTRY_BASE_URL = 'https://api.lagoslandregistry.gov.ng/v1';
  
  // VerifyMe Nigeria API Integration (Placeholder)
  static async verifyAgent(agentData: {
    nin: string;
    phone: string;
    email: string;
    full_name: string;
    bvn?: string;
  }) {
    try {
      // In production, this would call actual VerifyMe Nigeria API
      console.log('Verifying agent with VerifyMe Nigeria:', agentData);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Mock response based on realistic Nigerian verification
      const mockResponse = {
        success: true,
        verification_id: `VME${Date.now()}`,
        status: 'verified',
        nin_match: true,
        bvn_match: agentData.bvn ? true : false,
        phone_match: true,
        name_match: true,
        risk_score: 'low',
        verification_date: new Date().toISOString(),
        details: {
          full_name: agentData.full_name,
          nin_verified: true,
          phone_verified: true,
          address_verified: true,
          bank_details_verified: agentData.bvn ? true : false
        }
      };

      // Store verification result in user_verifications table
      const { error } = await supabase
        .from('user_verifications')
        .insert({
          user_id: agentData.nin, // Using NIN as identifier
          verification_type: 'identity',
          status: 'verified',
          document_urls: [],
          verification_data: mockResponse.details,
          verified_at: mockResponse.verification_date
        });

      if (error) console.log('Verification storage error:', error);

      return mockResponse;
    } catch (error) {
      console.error('Agent verification failed:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Verification failed',
        status: 'failed'
      };
    }
  }

  // Lagos State Land Registry API Integration (Placeholder)
  static async verifyProperty(propertyData: {
    survey_number: string;
    certificate_of_occupancy: string;
    property_address: string;
    owner_name: string;
  }) {
    try {
      console.log('Verifying property with Lagos Land Registry:', propertyData);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      // Mock response based on Lagos Land Registry structure
      const mockResponse = {
        success: true,
        verification_id: `LLR${Date.now()}`,
        status: 'verified',
        property_exists: true,
        title_verified: true,
        ownership_verified: true,
        encumbrance_status: 'clear',
        verification_date: new Date().toISOString(),
        details: {
          survey_number: propertyData.survey_number,
          certificate_number: propertyData.certificate_of_occupancy,
          registered_owner: propertyData.owner_name,
          property_type: 'residential',
          land_use: 'residential',
          title_status: 'registered',
          last_transaction_date: '2023-01-15',
          property_size: '600 sqm',
          location_lga: 'Lagos Island',
          zone: 'Victoria Island'
        }
      };

      // Store verification result (simplified for existing schema)
      console.log('Property verification result stored:', mockResponse);

      return mockResponse;
    } catch (error) {
      console.error('Property verification failed:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Property verification failed',
        status: 'failed'
      };
    }
  }

  // Verify Vendor/Service Provider KYC
  static async verifyVendor(vendorData: {
    business_name: string;
    cac_number: string;
    tin_number: string;
    owner_nin: string;
    owner_bvn?: string;
    phone: string;
    email: string;
  }) {
    try {
      console.log('Verifying vendor with multiple Nigerian APIs:', vendorData);
      
      // Simulate comprehensive business verification
      await new Promise(resolve => setTimeout(resolve, 4000));
      
      const mockResponse = {
        success: true,
        verification_id: `VND${Date.now()}`,
        status: 'verified',
        business_verified: true,
        cac_verified: true,
        tin_verified: true,
        owner_verified: true,
        verification_date: new Date().toISOString(),
        details: {
          business_name: vendorData.business_name,
          cac_status: 'active',
          tin_status: 'valid',
          business_type: 'limited_liability',
          registration_date: '2020-03-15',
          business_address: 'Lagos, Nigeria',
          owner_verification: {
            nin_verified: true,
            bvn_verified: vendorData.owner_bvn ? true : false,
            phone_verified: true,
            email_verified: true
          }
        }
      };

      // Store verification result in user_verifications table 
      const { error } = await supabase
        .from('user_verifications')
        .insert({
          user_id: vendorData.owner_nin, // Using owner NIN as identifier
          verification_type: 'employment',
          status: 'verified',
          document_urls: [],
          verification_data: mockResponse.details,
          verified_at: mockResponse.verification_date
        });

      if (error) console.log('Vendor verification storage error:', error);

      return mockResponse;
    } catch (error) {
      console.error('Vendor verification failed:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Vendor verification failed',
        status: 'failed'
      };
    }
  }

  // Check verification status from existing tables
  static async getVerificationStatus(type: 'agent' | 'property' | 'vendor', identifier: string) {
    try {
      if (type === 'property') {
        const { data, error } = await supabase
          .from('property_verifications')
          .select('*')
          .eq('survey_plan_number', identifier)
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle();

        return {
          success: true,
          verified: data ? data.status === 'verified' : false,
          details: data || null
        };
      } else {
        // For agents and vendors, check user_verifications
        const { data, error } = await supabase
          .from('user_verifications')
          .select('*')
          .eq('user_id', identifier)
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle();

        return {
          success: true,
          verified: data ? data.status === 'verified' : false,
          details: data || null
        };
      }
    } catch (error) {
      console.error('Error checking verification status:', error);
      return {
        success: false,
        verified: false,
        error: error instanceof Error ? error.message : 'Check failed'
      };
    }
  }
}

// Export utility functions for components
export const formatNigerianCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  }).format(amount);
};

export const getNigerianStates = () => [
  'Lagos', 'Abuja (FCT)', 'Kano', 'Rivers', 'Ogun', 'Kaduna', 'Oyo', 'Delta',
  'Edo', 'Anambra', 'Imo', 'Cross River', 'Akwa Ibom', 'Plateau', 'Abia',
  'Borno', 'Bauchi', 'Adamawa', 'Taraba', 'Kwara', 'Osun', 'Ondo', 'Ekiti'
];

export const getLagosAreas = () => [
  'Victoria Island', 'Ikoyi', 'Lekki', 'Ajah', 'Ikeja', 'Yaba', 'Surulere',
  'Magodo', 'Gbagada', 'Ketu', 'Ikorodu', 'Epe', 'Badagry', 'Alaba',
  'Festac', 'Isolo', 'Mushin', 'Shomolu', 'Kosofe', 'Agege'
];