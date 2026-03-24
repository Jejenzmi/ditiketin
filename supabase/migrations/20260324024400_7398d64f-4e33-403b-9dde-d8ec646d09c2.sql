
-- Add platform fee percent and fee status to events table
ALTER TABLE public.events 
  ADD COLUMN platform_fee_percent numeric(5,2) NOT NULL DEFAULT 3.00,
  ADD COLUMN fee_status text NOT NULL DEFAULT 'approved';

-- Enable realtime for orders table
ALTER PUBLICATION supabase_realtime ADD TABLE public.orders;
