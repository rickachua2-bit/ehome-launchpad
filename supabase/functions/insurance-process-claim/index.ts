import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const { policyId, incidentDate, incidentType, claimAmount, description, documentUrls, userId } = await req.json();

    console.log('Processing claim submission for user:', userId);

    // Validate policy exists and is active
    const { data: policy, error: policyError } = await supabase
      .from('user_insurance_policies')
      .select('*, insurance_plans(*)')
      .eq('id', policyId)
      .eq('user_id', userId)
      .eq('status', 'active')
      .single();

    if (policyError || !policy) {
      throw new Error('Invalid or inactive policy');
    }

    // Check if claim amount exceeds coverage
    if (claimAmount > policy.coverage_amount) {
      throw new Error(`Claim amount exceeds policy coverage of ${policy.coverage_amount}`);
    }

    // Generate claim number
    const claimNumber = `CLM-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

    // Calculate fraud score (basic AI-powered detection)
    const fraudScore = await calculateFraudScore({
      claimAmount,
      policyValue: policy.coverage_amount,
      incidentDate,
      policyStartDate: policy.start_date,
      incidentType,
      description,
    });

    console.log('Fraud score calculated:', fraudScore);

    // Determine initial status based on fraud score
    let status = 'pending';
    let requiresManualReview = false;

    if (fraudScore > 70) {
      status = 'under_review';
      requiresManualReview = true;
      console.log('High fraud score - flagged for manual review');
    } else if (fraudScore < 30 && claimAmount < policy.coverage_amount * 0.2) {
      status = 'under_review'; // Low-risk, fast-track
      console.log('Low fraud score - fast-track review');
    }

    // Create claim record
    const { data: claim, error: claimError } = await supabase
      .from('insurance_claims')
      .insert({
        user_id: userId,
        policy_id: policyId,
        claim_number: claimNumber,
        incident_date: incidentDate,
        incident_type: incidentType,
        claim_amount: claimAmount,
        description,
        document_urls: documentUrls,
        status,
        fraud_score: fraudScore,
        requires_manual_review: requiresManualReview,
        status_history: [{
          status,
          timestamp: new Date().toISOString(),
          notes: 'Claim submitted successfully',
        }],
      })
      .select()
      .single();

    if (claimError) {
      console.error('Error creating claim:', claimError);
      throw claimError;
    }

    console.log('Claim created successfully:', claim.id);

    // Create notification for user
    await supabase
      .from('notifications')
      .insert({
        user_id: userId,
        title: 'Claim Submitted Successfully',
        message: `Your claim #${claimNumber} has been submitted and is under review. We'll notify you of any updates.`,
        type: 'insurance_claim',
        metadata: { claimId: claim.id, claimNumber },
      });

    // If high fraud score, notify admin
    if (requiresManualReview) {
      await supabase
        .from('admin_notifications')
        .insert({
          title: 'High-Risk Claim Requires Review',
          message: `Claim #${claimNumber} has a fraud score of ${fraudScore} and requires manual review.`,
          type: 'fraud_alert',
          priority: 'high',
          metadata: { claimId: claim.id, fraudScore },
        });
    }

    return new Response(
      JSON.stringify({
        success: true,
        claimId: claim.id,
        claimNumber,
        status,
        fraudScore,
        message: 'Claim submitted successfully',
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );

  } catch (error) {
    console.error('Error processing claim:', error);
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message 
      }),
      {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});

// AI-powered fraud detection algorithm
async function calculateFraudScore(params: {
  claimAmount: number;
  policyValue: number;
  incidentDate: string;
  policyStartDate: string;
  incidentType: string;
  description: string;
}): Promise<number> {
  let score = 0;

  // Factor 1: Claim amount vs policy value ratio
  const amountRatio = params.claimAmount / params.policyValue;
  if (amountRatio > 0.9) score += 30; // Claims for 90%+ of policy value are suspicious
  else if (amountRatio > 0.7) score += 20;
  else if (amountRatio > 0.5) score += 10;

  // Factor 2: Time between policy start and incident
  const daysSincePolicy = Math.floor(
    (new Date(params.incidentDate).getTime() - new Date(params.policyStartDate).getTime()) / (1000 * 60 * 60 * 24)
  );
  if (daysSincePolicy < 30) score += 25; // Very suspicious if within first month
  else if (daysSincePolicy < 90) score += 15;
  else if (daysSincePolicy < 180) score += 5;

  // Factor 3: Description analysis (simple keyword detection)
  const suspiciousKeywords = ['total loss', 'complete destruction', 'everything', 'all items', 'entire'];
  const descriptionLower = params.description.toLowerCase();
  const suspiciousCount = suspiciousKeywords.filter(keyword => descriptionLower.includes(keyword)).length;
  score += suspiciousCount * 8;

  // Factor 4: Incident type risk scoring
  const highRiskTypes = ['fire', 'flood', 'theft'];
  if (highRiskTypes.includes(params.incidentType)) score += 10;

  // Factor 5: Description length (very short descriptions are suspicious)
  if (params.description.length < 100) score += 15;

  // Normalize score to 0-100 range
  return Math.min(100, Math.max(0, score));
}
