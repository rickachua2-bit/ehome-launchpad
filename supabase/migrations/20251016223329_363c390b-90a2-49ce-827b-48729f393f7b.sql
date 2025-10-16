-- Create wallets for existing users who don't have one yet
INSERT INTO public.wallets (user_id, balance, currency)
SELECT id, 0, 'NGN'
FROM public.users
WHERE id NOT IN (SELECT user_id FROM public.wallets)
ON CONFLICT (user_id) DO NOTHING;