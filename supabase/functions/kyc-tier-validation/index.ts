import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface ValidationRequest {
  user_id: string
  validation_type: 'property_listing' | 'escrow_transaction' | 'featured_ad' | 'premium_service'
  amount?: number
  current_count?: number
}

interface KycTierLimits {
  tier: string
  max_properties: number | null
  max_escrow_amount: number
  max_daily_transactions: number
  featured_ads_allowed: boolean
  premium_services_allowed: boolean
}

const tierLimits: Record<string, KycTierLimits> = {
  'tier_1_basic': {
    tier: 'tier_1_basic',
    max_properties: 5,
    max_escrow_amount: 500000, // ₦500k
    max_daily_transactions: 3,
    featured_ads_allowed: false,
    premium_services_allowed: false
  },
  'tier_2_business_lite': {
    tier: 'tier_2_business_lite',
    max_properties: 20,
    max_escrow_amount: 5000000, // ₦5M
    max_daily_transactions: 10,
    featured_ads_allowed: true,
    premium_services_allowed: false
  },
  'tier_3_verified_business': {
    tier: 'tier_3_verified_business',
    max_properties: null, // unlimited
    max_escrow_amount: 50000000, // ₦50M (practical limit)
    max_daily_transactions: 50,
    featured_ads_allowed: true,
    premium_services_allowed: true
  },
  'tier_4_enterprise': {
    tier: 'tier_4_enterprise',
    max_properties: null, // unlimited
    max_escrow_amount: 100000000, // ₦100M
    max_daily_transactions: 100,
    featured_ads_allowed: true,
    premium_services_allowed: true
  }
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    const { user_id, validation_type, amount, current_count }: ValidationRequest = await req.json()

    console.log(`KYC Validation Request:`, { user_id, validation_type, amount, current_count })

    // Get user's KYC tier
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('kyc_tier, is_verified, verification_status')
      .eq('id', user_id)
      .single()

    if (userError || !userData) {
      console.error('Error fetching user:', userError)
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: 'User not found',
          allowed: false
        }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 404
        }
      )
    }

    const userTier = userData.kyc_tier || 'tier_1_basic'
    const limits = tierLimits[userTier]

    if (!limits) {
      console.error('Invalid tier:', userTier)
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: 'Invalid KYC tier',
          allowed: false
        }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400
        }
      )
    }

    let validationResult = {
      success: true,
      allowed: true,
      tier: userTier,
      limits: limits,
      message: '',
      upgrade_suggestion: ''
    }

    // Perform validation based on type
    switch (validation_type) {
      case 'property_listing':
        if (limits.max_properties !== null && current_count !== undefined) {
          if (current_count >= limits.max_properties) {
            validationResult = {
              ...validationResult,
              allowed: false,
              message: `You have reached the maximum ${limits.max_properties} property listings for ${userTier.replace('_', ' ').toUpperCase()}.`,
              upgrade_suggestion: userTier === 'tier_1_basic' 
                ? 'Upload CAC documents to upgrade to Tier 2 (20 listings)'
                : userTier === 'tier_2_business_lite'
                ? 'Complete full verification to upgrade to Tier 3 (unlimited listings)'
                : ''
            }
          }
        }
        break

      case 'escrow_transaction':
        if (amount && amount > limits.max_escrow_amount) {
          validationResult = {
            ...validationResult,
            allowed: false,
            message: `Transaction amount ₦${amount.toLocaleString()} exceeds your tier limit of ₦${limits.max_escrow_amount.toLocaleString()}.`,
            upgrade_suggestion: userTier === 'tier_1_basic'
              ? 'Upload CAC documents to increase limit to ₦5M'
              : userTier === 'tier_2_business_lite'
              ? 'Complete full verification for unlimited transactions'
              : ''
          }
        }
        break

      case 'featured_ad':
        if (!limits.featured_ads_allowed) {
          validationResult = {
            ...validationResult,
            allowed: false,
            message: 'Featured ads are not available for your current tier.',
            upgrade_suggestion: 'Upload CAC documents to unlock featured ads'
          }
        }
        break

      case 'premium_service':
        if (!limits.premium_services_allowed) {
          validationResult = {
            ...validationResult,
            allowed: false,
            message: 'Premium services are not available for your current tier.',
            upgrade_suggestion: 'Complete full verification to access premium services'
          }
        }
        break

      default:
        validationResult = {
          ...validationResult,
          allowed: false,
          message: 'Invalid validation type'
        }
    }

    // Log validation result
    await supabase
      .from('kyc_validation_logs')
      .insert({
        user_id,
        validation_type,
        current_tier: userTier,
        amount: amount || null,
        current_count: current_count || null,
        validation_result: validationResult.allowed,
        limits_applied: limits,
        created_at: new Date().toISOString()
      })

    console.log('Validation result:', validationResult)

    return new Response(
      JSON.stringify(validationResult),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200
      }
    )

  } catch (error) {
    console.error('KYC validation error:', error)
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message,
        allowed: false
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500
      }
    )
  }
})