-- Create table to store exam PIN purchases
CREATE TABLE public.exam_pin_purchases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id TEXT NOT NULL,
  provider_code TEXT NOT NULL,
  variation_code TEXT,
  pin_code TEXT NOT NULL,
  pin_serial TEXT,
  amount NUMERIC NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 1,
  reference TEXT NOT NULL UNIQUE,
  transaction_id TEXT,
  purchase_date TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  expires_at TIMESTAMP WITH TIME ZONE,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.exam_pin_purchases ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can view their own exam PIN purchases" 
ON public.exam_pin_purchases 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own exam PIN purchases" 
ON public.exam_pin_purchases 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "System can manage exam PIN purchases" 
ON public.exam_pin_purchases 
FOR ALL 
USING (true)
WITH CHECK (true);

-- Create index for better performance
CREATE INDEX idx_exam_pin_purchases_user_id ON public.exam_pin_purchases(user_id);
CREATE INDEX idx_exam_pin_purchases_reference ON public.exam_pin_purchases(reference);
CREATE INDEX idx_exam_pin_purchases_purchase_date ON public.exam_pin_purchases(purchase_date DESC);