
-- Allow authenticated users to insert order items for their own orders
CREATE POLICY "Users can insert order items"
ON public.order_items
FOR INSERT
TO authenticated
WITH CHECK (EXISTS (
  SELECT 1 FROM public.orders WHERE orders.id = order_items.order_id AND orders.user_id = auth.uid()
));

-- Allow authenticated users to insert tickets for their own order items
CREATE POLICY "Users can insert tickets"
ON public.tickets
FOR INSERT
TO authenticated
WITH CHECK (EXISTS (
  SELECT 1 FROM public.order_items oi
  JOIN public.orders o ON o.id = oi.order_id
  WHERE oi.id = tickets.order_item_id AND o.user_id = auth.uid()
));
