-- Fix previous attempt: recreate policies safely

-- Create enum for escrow status if not exists
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'escrow_status_type') THEN
    CREATE TYPE public.escrow_status_type AS ENUM ('none','created','funded','released','disputed');
  END IF;
END$$;

-- Add missing columns to orders table
ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS vendor_id uuid,
  ADD COLUMN IF NOT EXISTS logistics_provider_id uuid,
  ADD COLUMN IF NOT EXISTS escrow_transaction_id uuid,
  ADD COLUMN IF NOT EXISTS escrow_status public.escrow_status_type DEFAULT 'none'::public.escrow_status_type,
  ADD COLUMN IF NOT EXISTS tracking_info jsonb DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS status_reason text;

-- Optional FKs (set null on deletion)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'orders_vendor_id_fkey'
  ) THEN
    ALTER TABLE public.orders
      ADD CONSTRAINT orders_vendor_id_fkey FOREIGN KEY (vendor_id) REFERENCES public.vendors(id) ON DELETE SET NULL;
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'orders_logistics_provider_id_fkey'
  ) THEN
    ALTER TABLE public.orders
      ADD CONSTRAINT orders_logistics_provider_id_fkey FOREIGN KEY (logistics_provider_id) REFERENCES public.logistics_providers(id) ON DELETE SET NULL;
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'orders_escrow_transaction_id_fkey'
  ) THEN
    ALTER TABLE public.orders
      ADD CONSTRAINT orders_escrow_transaction_id_fkey FOREIGN KEY (escrow_transaction_id) REFERENCES public.escrow_transactions(id) ON DELETE SET NULL;
  END IF;
END$$;

-- Create order_status_logs table
CREATE TABLE IF NOT EXISTS public.order_status_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  status text NOT NULL,
  updated_by uuid,
  reason text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.order_status_logs ENABLE ROW LEVEL SECURITY;

-- Policies: drop if exists then create
DROP POLICY IF EXISTS "Participants can insert order status logs" ON public.order_status_logs;
CREATE POLICY "Participants can insert order status logs"
ON public.order_status_logs
FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.orders o
    WHERE o.id = order_id AND (
      o.user_id = auth.uid()
      OR (o.vendor_id IS NOT NULL AND EXISTS (SELECT 1 FROM public.vendors v WHERE v.id = o.vendor_id AND v.user_id = auth.uid()))
      OR (o.logistics_provider_id IS NOT NULL AND EXISTS (SELECT 1 FROM public.logistics_providers lp WHERE lp.id = o.logistics_provider_id AND lp.user_id = auth.uid()))
    )
  )
);

DROP POLICY IF EXISTS "Participants can view order status logs" ON public.order_status_logs;
CREATE POLICY "Participants can view order status logs"
ON public.order_status_logs
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.orders o
    WHERE o.id = order_status_logs.order_id AND (
      o.user_id = auth.uid()
      OR (o.vendor_id IS NOT NULL AND EXISTS (SELECT 1 FROM public.vendors v WHERE v.id = o.vendor_id AND v.user_id = auth.uid()))
      OR (o.logistics_provider_id IS NOT NULL AND EXISTS (SELECT 1 FROM public.logistics_providers lp WHERE lp.id = o.logistics_provider_id AND lp.user_id = auth.uid()))
    )
  )
);

-- Create order_disputes table
CREATE TABLE IF NOT EXISTS public.order_disputes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  raised_by uuid NOT NULL,
  reason text NOT NULL,
  description text,
  status text NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.order_disputes ENABLE ROW LEVEL SECURITY;

-- Ensure updated_at trigger exists for order_disputes
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'trg_order_disputes_updated_at'
  ) THEN
    CREATE TRIGGER trg_order_disputes_updated_at
    BEFORE UPDATE ON public.order_disputes
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
  END IF;
END$$;

-- Policies for order_disputes
DROP POLICY IF EXISTS "Participants can insert order disputes" ON public.order_disputes;
CREATE POLICY "Participants can insert order disputes"
ON public.order_disputes
FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.orders o
    WHERE o.id = order_id AND (
      o.user_id = auth.uid()
      OR (o.vendor_id IS NOT NULL AND EXISTS (SELECT 1 FROM public.vendors v WHERE v.id = o.vendor_id AND v.user_id = auth.uid()))
      OR (o.logistics_provider_id IS NOT NULL AND EXISTS (SELECT 1 FROM public.logistics_providers lp WHERE lp.id = o.logistics_provider_id AND lp.user_id = auth.uid()))
    )
  )
);

DROP POLICY IF EXISTS "Participants can view order disputes" ON public.order_disputes;
CREATE POLICY "Participants can view order disputes"
ON public.order_disputes
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.orders o
    WHERE o.id = order_disputes.order_id AND (
      o.user_id = auth.uid()
      OR (o.vendor_id IS NOT NULL AND EXISTS (SELECT 1 FROM public.vendors v WHERE v.id = o.vendor_id AND v.user_id = auth.uid()))
      OR (o.logistics_provider_id IS NOT NULL AND EXISTS (SELECT 1 FROM public.logistics_providers lp WHERE lp.id = o.logistics_provider_id AND lp.user_id = auth.uid()))
    )
  )
);

-- Performance indexes
CREATE INDEX IF NOT EXISTS idx_order_status_logs_order_created ON public.order_status_logs(order_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_order_disputes_order_created ON public.order_disputes(order_id, created_at DESC);
