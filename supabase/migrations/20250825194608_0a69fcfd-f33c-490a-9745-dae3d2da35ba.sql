-- Schedule auto-release rules function to run every 10 minutes
select cron.schedule(
  'auto-release-escrow-rules-every-10-min',
  '*/10 * * * *',
  $$
  select net.http_post(
    url := 'https://nkqqwzehyakeegrockyt.supabase.co/functions/v1/auto-release-escrow-rules',
    headers := '{"Content-Type": "application/json", "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5rcXF3emVoeWFrZWVncm9ja3l0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTU4OTA0NzAsImV4cCI6MjA3MTQ2NjQ3MH0.b8tVIgcKCoijgO3FYelJc6XxHdOneehvuoXg5axXR_k"}'::jsonb,
    body := jsonb_build_object('trigger', 'cron')
  );
  $$
);
