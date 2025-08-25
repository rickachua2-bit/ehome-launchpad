import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface CleanupRule {
  table: string;
  conditions: string[];
  label: string;
}

const cleanupRules: CleanupRule[] = [
  {
    table: 'profiles',
    conditions: [
      "email ILIKE '%demo@%'",
      "email ILIKE '%test@%'",
      "email ILIKE '%sample@%'",
      "email ILIKE '%placeholder@%'",
      "full_name ILIKE '%demo%'",
      "full_name ILIKE '%test%'",
      "full_name = 'Sample User'"
    ],
    label: 'Demo/Test Users'
  },
  {
    table: 'properties',
    conditions: [
      "title ILIKE '%demo%'",
      "title ILIKE '%sample%'",
      "title ILIKE '%test%'",
      "title ILIKE '%placeholder%'",
      "description ILIKE '%sample property%'",
      "description ILIKE '%demo listing%'",
      "location ILIKE '%Sample%'",
      "location ILIKE '%Demo%'"
    ],
    label: 'Demo Properties'
  },
  {
    table: 'products',
    conditions: [
      "name ILIKE '%demo%'",
      "name ILIKE '%sample%'",
      "name ILIKE '%test%'",
      "description ILIKE '%sample product%'",
      "description ILIKE '%demo item%'"
    ],
    label: 'Demo Products'
  },
  {
    table: 'services',
    conditions: [
      "name ILIKE '%demo%'",
      "name ILIKE '%sample%'",
      "name ILIKE '%test%'",
      "description ILIKE '%sample service%'",
      "description ILIKE '%demo service%'"
    ],
    label: 'Demo Services'
  },
  {
    table: 'wallet_transactions',
    conditions: [
      "description ILIKE '%test%'",
      "description ILIKE '%demo%'",
      "description ILIKE '%sample%'",
      "reference ILIKE 'TEST_%'",
      "reference ILIKE 'DEMO_%'",
      "reference ILIKE 'SAMPLE_%'"
    ],
    label: 'Test Transactions'
  },
  {
    table: 'logistics_providers',
    conditions: [
      "company_name ILIKE '%demo%'",
      "company_name ILIKE '%sample%'",
      "company_name ILIKE '%test%'",
      "description ILIKE '%sample%'",
      "description ILIKE '%demo%'"
    ],
    label: 'Demo Logistics Providers'
  },
  {
    table: 'legal_requests',
    conditions: [
      "title ILIKE '%demo%'",
      "title ILIKE '%sample%'",
      "title ILIKE '%test%'",
      "description ILIKE '%sample request%'",
      "description ILIKE '%demo request%'"
    ],
    label: 'Demo Legal Requests'
  }
];

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  try {
    // Get auth header and verify super admin
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Authorization required' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Create supabase client with service role key for admin operations
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseServiceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    
    if (!supabaseUrl || !supabaseServiceRoleKey) {
      console.error('Missing Supabase environment variables');
      return new Response(JSON.stringify({ error: 'Server configuration error' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceRoleKey);

    // Create client with user token to verify permissions
    const supabaseUser = createClient(supabaseUrl, Deno.env.get('SUPABASE_ANON_KEY')!, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      },
      global: {
        headers: {
          Authorization: authHeader,
        },
      },
    });

    // Verify user is super admin
    const { data: { user }, error: userError } = await supabaseUser.auth.getUser();
    if (userError || !user) {
      console.error('User verification failed:', userError);
      return new Response(JSON.stringify({ error: 'Invalid authentication' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Check if user has super_admin role
    const { data: userRoles, error: roleError } = await supabaseUser
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id)
      .eq('role', 'super_admin')
      .eq('is_active', true);

    if (roleError || !userRoles || userRoles.length === 0) {
      console.error('Super admin verification failed:', roleError);
      return new Response(JSON.stringify({ error: 'Insufficient permissions' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { dryRun = false } = await req.json();

    // Create cleanup run record
    const { data: cleanupRun, error: runError } = await supabaseAdmin
      .from('data_cleanup_runs')
      .insert({
        run_by_user_id: user.id,
        status: 'running',
        notes: dryRun ? 'Dry run - no data deleted' : 'Production cleanup'
      })
      .select()
      .single();

    if (runError || !cleanupRun) {
      console.error('Failed to create cleanup run:', runError);
      return new Response(JSON.stringify({ error: 'Failed to initialize cleanup' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    console.log(`Starting data cleanup run ${cleanupRun.id} (dry run: ${dryRun})`);

    const deletedCounts: Record<string, number> = {};
    const summary: Record<string, any> = {};

    try {
      // Process each cleanup rule
      for (const rule of cleanupRules) {
        console.log(`Processing ${rule.label} in table ${rule.table}`);
        
        // Build WHERE clause from conditions
        const whereClause = rule.conditions.join(' OR ');
        
        if (dryRun) {
          // Just count records that would be deleted
          const { count, error: countError } = await supabaseAdmin
            .from(rule.table)
            .select('*', { count: 'exact', head: true })
            .or(whereClause);

          if (countError) {
            console.error(`Count error for ${rule.table}:`, countError);
            deletedCounts[rule.table] = 0;
          } else {
            deletedCounts[rule.table] = count || 0;
          }
        } else {
          // First, backup records that will be deleted
          const { data: recordsToDelete, error: selectError } = await supabaseAdmin
            .from(rule.table)
            .select('*')
            .or(whereClause);

          if (selectError) {
            console.error(`Select error for ${rule.table}:`, selectError);
            deletedCounts[rule.table] = 0;
            continue;
          }

          if (recordsToDelete && recordsToDelete.length > 0) {
            // Backup records
            const backups = recordsToDelete.map(record => ({
              run_id: cleanupRun.id,
              table_name: rule.table,
              record: record
            }));

            const { error: backupError } = await supabaseAdmin
              .from('data_cleanup_backups')
              .insert(backups);

            if (backupError) {
              console.error(`Backup error for ${rule.table}:`, backupError);
              throw new Error(`Failed to backup ${rule.table} records`);
            }

            // Delete records
            const { error: deleteError } = await supabaseAdmin
              .from(rule.table)
              .delete()
              .or(whereClause);

            if (deleteError) {
              console.error(`Delete error for ${rule.table}:`, deleteError);
              throw new Error(`Failed to delete ${rule.table} records`);
            }

            deletedCounts[rule.table] = recordsToDelete.length;
            console.log(`Deleted ${recordsToDelete.length} records from ${rule.table}`);
          } else {
            deletedCounts[rule.table] = 0;
          }
        }

        summary[rule.table] = {
          label: rule.label,
          deleted: deletedCounts[rule.table],
          conditions_used: rule.conditions.length
        };
      }

      // Update cleanup run with results
      const { error: updateError } = await supabaseAdmin
        .from('data_cleanup_runs')
        .update({
          finished_at: new Date().toISOString(),
          status: 'completed',
          deleted_counts: deletedCounts,
          summary: summary
        })
        .eq('id', cleanupRun.id);

      if (updateError) {
        console.error('Failed to update cleanup run:', updateError);
      }

      console.log(`Cleanup run ${cleanupRun.id} completed successfully`);

      return new Response(JSON.stringify({
        success: true,
        runId: cleanupRun.id,
        dryRun,
        deletedCounts,
        summary,
        totalDeleted: Object.values(deletedCounts).reduce((sum, count) => sum + count, 0)
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });

    } catch (error) {
      console.error('Cleanup error:', error);

      // Update run with error status
      await supabaseAdmin
        .from('data_cleanup_runs')
        .update({
          finished_at: new Date().toISOString(),
          status: 'failed',
          deleted_counts: deletedCounts,
          summary: { ...summary, error: error.message }
        })
        .eq('id', cleanupRun.id);

      return new Response(JSON.stringify({
        error: 'Cleanup failed',
        details: error.message,
        runId: cleanupRun.id,
        partialResults: deletedCounts
      }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

  } catch (error) {
    console.error('Error in data-cleanup function:', error);
    return new Response(JSON.stringify({ 
      error: 'Internal server error',
      details: error.message 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});