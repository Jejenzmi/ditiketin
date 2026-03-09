
-- Allow organizers to update tickets for their events (check-in)
CREATE POLICY "Organizers can update tickets for their events"
ON public.tickets
FOR UPDATE
TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.events WHERE events.id = tickets.event_id AND events.organizer_id = auth.uid()
))
WITH CHECK (EXISTS (
  SELECT 1 FROM public.events WHERE events.id = tickets.event_id AND events.organizer_id = auth.uid()
));

-- Allow organizers to view tickets for their events
CREATE POLICY "Organizers can view tickets for their events"
ON public.tickets
FOR SELECT
TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.events WHERE events.id = tickets.event_id AND events.organizer_id = auth.uid()
));
