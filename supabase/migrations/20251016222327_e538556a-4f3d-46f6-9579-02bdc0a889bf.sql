-- Remove all dummy/demo data - only from existing tables
-- Based on actual table structure

-- Delete property-related data
DELETE FROM property_status_logs WHERE TRUE;
DELETE FROM agent_status_reminders WHERE TRUE;
DELETE FROM inspection_bookings WHERE TRUE;
DELETE FROM user_property_views WHERE TRUE;
DELETE FROM virtual_tour_sessions WHERE TRUE;
DELETE FROM virtual_tour_participants WHERE TRUE;
DELETE FROM inspection_reviews WHERE TRUE;

-- Delete properties
DELETE FROM properties WHERE TRUE;

-- Delete agent-related data  
DELETE FROM agent_trust_ratings WHERE TRUE;
DELETE FROM agent_performance_metrics WHERE TRUE;
DELETE FROM agent_availability WHERE TRUE;
DELETE FROM agent_blocked_slots WHERE TRUE;
DELETE FROM agent_custom_slots WHERE TRUE;
DELETE FROM agent_reviews WHERE TRUE;
DELETE FROM co_broking_deals WHERE TRUE;
DELETE FROM co_broking_participants WHERE TRUE;
DELETE FROM co_broking_activity_log WHERE TRUE;
DELETE FROM co_broking_webrtc_signals WHERE TRUE;
DELETE FROM co_broking_requests WHERE TRUE;
DELETE FROM co_broking_applications WHERE TRUE;

-- Delete all agents
DELETE FROM agents WHERE TRUE;

-- Delete CRM data
DELETE FROM crm_activities WHERE TRUE;
DELETE FROM crm_leads WHERE TRUE;
DELETE FROM crm_lead_property_interests WHERE TRUE;
DELETE FROM crm_tasks WHERE TRUE;
DELETE FROM leads WHERE TRUE;

-- Delete vendor/marketplace demo data
DELETE FROM product_reviews WHERE TRUE;
DELETE FROM vendor_promotions WHERE TRUE;
DELETE FROM marketplace_orders WHERE TRUE;
DELETE FROM marketplace_order_items WHERE TRUE;
DELETE FROM orders WHERE TRUE;
DELETE FROM order_items WHERE TRUE;
DELETE FROM cart_items WHERE TRUE;
DELETE FROM products WHERE TRUE;
DELETE FROM vendors WHERE TRUE;

-- Delete service-related demo data
DELETE FROM service_reviews WHERE TRUE;
DELETE FROM service_bookings WHERE TRUE;
DELETE FROM services WHERE TRUE;

-- Delete logistics demo data
DELETE FROM logistics_bookings WHERE TRUE;
DELETE FROM logistics_reviews WHERE TRUE;
DELETE FROM logistics_provider_documents WHERE TRUE;
DELETE FROM logistics_providers WHERE TRUE;

-- Delete legal services demo data
DELETE FROM legal_services_requests WHERE TRUE;

-- Delete insurance demo data
DELETE FROM insurance_claims WHERE TRUE;
DELETE FROM insurance_payments WHERE TRUE;
DELETE FROM nigerian_insurance_plans WHERE TRUE;

-- Delete escrow and payment demo data
DELETE FROM escrow_transactions WHERE TRUE;
DELETE FROM rent_payments WHERE TRUE;
DELETE FROM review_rewards WHERE TRUE;
DELETE FROM payment_penalties WHERE TRUE;
DELETE FROM contract_payments WHERE TRUE;

-- Delete messaging demo data
DELETE FROM messages WHERE TRUE;
DELETE FROM conversations WHERE TRUE;

-- Delete leaderboard data
DELETE FROM cross_provider_leaderboard WHERE TRUE;
DELETE FROM cross_provider_ranking_history WHERE TRUE;

-- Delete statement data
DELETE FROM statement_payment_items WHERE TRUE;