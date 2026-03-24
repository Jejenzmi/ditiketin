
-- Add Flip payment columns to orders table
ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS flip_link_id text,
  ADD COLUMN IF NOT EXISTS flip_link_url text,
  ADD COLUMN IF NOT EXISTS flip_payment_id text;

-- Allow edge functions (service role) to update orders
-- We also need a policy for the callback to update order status
CREATE POLICY "Service role can update orders"
ON public.orders
FOR UPDATE
TO service_role
USING (true)
WITH CHECK (true);
