
-- Allow organizers to insert their own events
CREATE POLICY "Organizers can insert events"
ON public.events
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = organizer_id);

-- Allow organizers to update their own events
CREATE POLICY "Organizers can update their own events"
ON public.events
FOR UPDATE
TO authenticated
USING (auth.uid() = organizer_id)
WITH CHECK (auth.uid() = organizer_id);

-- Allow organizers to delete their own events
CREATE POLICY "Organizers can delete their own events"
ON public.events
FOR DELETE
TO authenticated
USING (auth.uid() = organizer_id);

-- Allow organizers to insert ticket categories for their events
CREATE POLICY "Organizers can insert ticket categories"
ON public.ticket_categories
FOR INSERT
TO authenticated
WITH CHECK (EXISTS (
  SELECT 1 FROM public.events WHERE events.id = ticket_categories.event_id AND events.organizer_id = auth.uid()
));

-- Allow organizers to update ticket categories for their events
CREATE POLICY "Organizers can update ticket categories"
ON public.ticket_categories
FOR UPDATE
TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.events WHERE events.id = ticket_categories.event_id AND events.organizer_id = auth.uid()
))
WITH CHECK (EXISTS (
  SELECT 1 FROM public.events WHERE events.id = ticket_categories.event_id AND events.organizer_id = auth.uid()
));
