
-- 1. Gate keepers table
CREATE TABLE public.gate_keepers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  merchant_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  event_id uuid REFERENCES public.events(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE (event_id, user_id)
);

ALTER TABLE public.gate_keepers ENABLE ROW LEVEL SECURITY;

-- Merchants can manage their own gate keepers
CREATE POLICY "Merchants can manage gate keepers"
ON public.gate_keepers FOR ALL
TO authenticated
USING (merchant_id = auth.uid())
WITH CHECK (merchant_id = auth.uid());

-- Gate keepers can view their own assignments
CREATE POLICY "Gate keepers can view own assignments"
ON public.gate_keepers FOR SELECT
TO authenticated
USING (user_id = auth.uid());

-- 2. Allow superadmins to manage all user_roles (INSERT specifically)
CREATE POLICY "Superadmins can insert roles"
ON public.user_roles FOR INSERT
TO authenticated
WITH CHECK (public.has_role(auth.uid(), 'superadmin'));

-- 3. Allow superadmins to view all profiles
CREATE POLICY "Superadmins can view all profiles"
ON public.profiles FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'superadmin'));

-- 4. Allow superadmins to view all user_roles
CREATE POLICY "Superadmins can view all user roles"
ON public.user_roles FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'superadmin'));

-- 5. Gate keeper ticket update policy
CREATE POLICY "Gate keepers can update tickets for assigned events"
ON public.tickets FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.gate_keepers
    WHERE gate_keepers.user_id = auth.uid()
      AND gate_keepers.event_id = tickets.event_id
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.gate_keepers
    WHERE gate_keepers.user_id = auth.uid()
      AND gate_keepers.event_id = tickets.event_id
  )
);

-- 6. Gate keepers can view tickets for assigned events
CREATE POLICY "Gate keepers can view tickets for assigned events"
ON public.tickets FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.gate_keepers
    WHERE gate_keepers.user_id = auth.uid()
      AND gate_keepers.event_id = tickets.event_id
  )
);
