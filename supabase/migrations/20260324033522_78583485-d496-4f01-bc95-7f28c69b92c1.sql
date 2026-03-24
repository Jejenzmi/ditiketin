
-- Table: viewed_events (track user event views for behavior analysis)
CREATE TABLE public.viewed_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  view_count integer NOT NULL DEFAULT 1,
  last_viewed_at timestamp with time zone NOT NULL DEFAULT now(),
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX viewed_events_user_event_idx ON public.viewed_events(user_id, event_id);

ALTER TABLE public.viewed_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own views" ON public.viewed_events FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Users can insert own views" ON public.viewed_events FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can update own views" ON public.viewed_events FOR UPDATE TO authenticated USING (user_id = auth.uid());

-- Table: wishlists
CREATE TABLE public.wishlists (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX wishlists_user_event_idx ON public.wishlists(user_id, event_id);

ALTER TABLE public.wishlists ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own wishlists" ON public.wishlists FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Users can insert own wishlists" ON public.wishlists FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can delete own wishlists" ON public.wishlists FOR DELETE TO authenticated USING (user_id = auth.uid());
