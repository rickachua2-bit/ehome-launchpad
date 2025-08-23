-- Enable required extensions
create extension if not exists pg_net;
create extension if not exists pg_cron;

-- Settings table for automated reports & alerts
create table if not exists public.admin_report_settings (
  id uuid primary key default gen_random_uuid(),
  weekly_enabled boolean not null default true,
  monthly_enabled boolean not null default true,
  quarterly_enabled boolean not null default false,
  recipient_emails text[] not null default '{}',
  alerts_email_enabled boolean not null default true,
  alerts_sms_enabled boolean not null default false,
  alerts_push_enabled boolean not null default false,
  alert_defaults boolean not null default true,
  alert_disputes boolean not null default true,
  alert_escrow boolean not null default true,
  alert_revenue_milestone boolean not null default true,
  revenue_milestone_threshold numeric not null default 10000000,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Generic updated_at trigger
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end; $$;

drop trigger if exists trg_admin_report_settings_updated on public.admin_report_settings;
create trigger trg_admin_report_settings_updated
before update on public.admin_report_settings
for each row execute function public.set_updated_at();

-- Report logs
create table if not exists public.admin_report_logs (
  id uuid primary key default gen_random_uuid(),
  period_type text not null check (period_type in ('weekly','monthly','quarterly')),
  period_start date not null,
  period_end date not null,
  sent_to text[] not null default '{}',
  status text not null default 'sent',
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- Alert logs
create table if not exists public.admin_alert_logs (
  id uuid primary key default gen_random_uuid(),
  alert_type text not null,
  message text not null,
  meta jsonb not null default '{}'::jsonb,
  recipients text[] not null default '{}',
  created_at timestamptz not null default now()
);

-- Helper to POST alert payloads to the admin-alerts Edge Function
create or replace function public.notify_admin_alert(payload jsonb)
returns void
language plpgsql
as $$
declare
  v_resp jsonb;
begin
  perform net.http_post(
    url := 'https://nkqqwzehyakeegrockyt.supabase.co/functions/v1/admin-alerts',
    headers := jsonb_build_object(
      'Content-Type','application/json',
      'Authorization','Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5rcXF3emVoeWFrZWVncm9ja3l0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTU4OTA0NzAsImV4cCI6MjA3MTQ2NjQ3MH0.b8tVIgcKCoijgO3FYelJc6XxHdOneehvuoXg5axXR_k'
    ),
    body := payload
  );
exception when others then
  -- Don't block originating transactions on alert errors
  null;
end;
$$;

-- Disputes: alert on new case
create or replace function public.trg_notify_dispute_opened()
returns trigger language plpgsql as $$
begin
  perform public.notify_admin_alert(
    jsonb_build_object(
      'type','dispute_opened',
      'dispute_id', new.id,
      'inspection_booking_id', new.inspection_booking_id,
      'raised_by', new.raised_by,
      'status', new.status,
      'created_at', new.created_at
    )
  );
  return new;
end; $$;

drop trigger if exists notify_dispute_opened on public.inspection_disputes;
create trigger notify_dispute_opened
after insert on public.inspection_disputes
for each row execute function public.trg_notify_dispute_opened();

-- Escrow releases: alert on release
create or replace function public.trg_notify_escrow_released()
returns trigger language plpgsql as $$
begin
  perform public.notify_admin_alert(
    jsonb_build_object(
      'type','escrow_released',
      'escrow_release_id', new.id,
      'escrow_transaction_id', new.escrow_transaction_id,
      'inspection_booking_id', new.inspection_booking_id,
      'amount', new.amount,
      'net_amount', new.net_amount,
      'platform_commission', new.platform_commission,
      'released_to', new.released_to,
      'created_at', new.created_at
    )
  );
  return new;
end; $$;

drop trigger if exists notify_escrow_released on public.escrow_releases;
create trigger notify_escrow_released
after insert on public.escrow_releases
for each row execute function public.trg_notify_escrow_released();

-- Payment defaults: alert when status flips to overdue
create or replace function public.trg_notify_payment_default()
returns trigger language plpgsql as $$
begin
  if new.payment_status = 'overdue' and coalesce(old.payment_status,'') <> 'overdue' then
    perform public.notify_admin_alert(
      jsonb_build_object(
        'type','payment_default',
        'contract_payment_id', new.id,
        'contract_id', new.contract_id,
        'contract_type', new.contract_type,
        'due_date', new.due_date,
        'amount', new.amount,
        'days_overdue', new.days_overdue,
        'updated_at', new.updated_at
      )
    );
  end if;
  return new;
end; $$;

drop trigger if exists notify_payment_default on public.contract_payments;
create trigger notify_payment_default
after update on public.contract_payments
for each row execute function public.trg_notify_payment_default();

-- Schedule weekly and monthly reports via pg_cron
-- Weekly (Mondays 08:00 UTC)
select
  cron.schedule(
    'weekly-admin-report',
    '0 8 * * 1',
    $$
    select net.http_post(
      url:='https://nkqqwzehyakeegrockyt.supabase.co/functions/v1/send-admin-report',
      headers:='{"Content-Type":"application/json","Authorization":"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5rcXF3emVoeWFrZWVncm9ja3l0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTU4OTA0NzAsImV4cCI6MjA3MTQ2NjQ3MH0.b8tVIgcKCoijgO3FYelJc6XxHdOneehvuoXg5axXR_k"}'::jsonb,
      body:='{"period":"weekly"}'::jsonb
    )
    $$
  );

-- Monthly (1st of month 08:00 UTC)
select
  cron.schedule(
    'monthly-admin-report',
    '0 8 1 * *',
    $$
    select net.http_post(
      url:='https://nkqqwzehyakeegrockyt.supabase.co/functions/v1/send-admin-report',
      headers:='{"Content-Type":"application/json","Authorization":"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5rcXF3emVoeWFrZWVncm9ja3l0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTU4OTA0NzAsImV4cCI6MjA3MTQ2NjQ3MH0.b8tVIgcKCoijgO3FYelJc6XxHdOneehvuoXg5axXR_k"}'::jsonb,
      body:='{"period":"monthly"}'::jsonb
    )
    $$
  );

-- Monthly revenue milestone check (28th 20:00 UTC)
select
  cron.schedule(
    'monthly-revenue-milestone-check',
    '0 20 28 * *',
    $$
    select net.http_post(
      url:='https://nkqqwzehyakeegrockyt.supabase.co/functions/v1/admin-alerts',
      headers:='{"Content-Type":"application/json","Authorization":"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5rcXF3emVoeWFrZWVncm9ja3l0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTU4OTA0NzAsImV4cCI6MjA3MTQ2NjQ3MH0.b8tVIgcKCoijgO3FYelJc6XxHdOneehvuoXg5axXR_k"}'::jsonb,
      body:='{"type":"revenue_milestone_check"}'::jsonb
    )
    $$
  );