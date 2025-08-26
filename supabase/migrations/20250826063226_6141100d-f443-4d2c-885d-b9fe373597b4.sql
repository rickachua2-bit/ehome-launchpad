-- Add RLS policies for vendors table to allow profile auto-creation
CREATE POLICY "Users can create their own vendor profile" 
ON public.vendors 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view their own vendor profile" 
ON public.vendors 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own vendor profile" 
ON public.vendors 
FOR UPDATE 
USING (auth.uid() = user_id);

-- Add RLS policies for wallets table to allow wallet auto-creation
CREATE POLICY "Users can create their own wallet" 
ON public.wallets 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view their own wallet" 
ON public.wallets 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own wallet" 
ON public.wallets 
FOR UPDATE 
USING (auth.uid() = user_id);