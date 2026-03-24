
-- Allow organizers to view ALL their own events (any status)
CREATE POLICY "Organizers can view their own events"
ON public.events
FOR SELECT
TO authenticated
USING (auth.uid() = organizer_id);

-- Allow superadmins to view all events
CREATE POLICY "Superadmins can view all events"
ON public.events
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'superadmin'));
