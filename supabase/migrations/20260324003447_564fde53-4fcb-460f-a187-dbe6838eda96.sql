
CREATE OR REPLACE FUNCTION public.increment_sold(cat_id uuid, qty integer)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  UPDATE ticket_categories
  SET sold = sold + qty,
      updated_at = now()
  WHERE id = cat_id;
END;
$$;
