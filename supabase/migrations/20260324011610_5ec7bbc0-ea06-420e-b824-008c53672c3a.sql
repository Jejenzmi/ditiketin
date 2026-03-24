CREATE POLICY "Organizers can view orders for their events"
ON public.orders
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM events
    WHERE events.id = orders.event_id
    AND events.organizer_id = auth.uid()
  )
);

CREATE POLICY "Organizers can view order items for their events"
ON public.order_items
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM orders
    JOIN events ON events.id = orders.event_id
    WHERE orders.id = order_items.order_id
    AND events.organizer_id = auth.uid()
  )
);