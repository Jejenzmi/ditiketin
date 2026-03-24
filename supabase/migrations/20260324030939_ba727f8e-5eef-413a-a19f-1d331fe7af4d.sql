CREATE OR REPLACE FUNCTION public.check_merchant_status(p_email text)
RETURNS TABLE (
  company_name text,
  pic_name text,
  status text,
  rejection_reason text,
  created_at timestamptz
)
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT company_name, pic_name, status, rejection_reason, created_at
  FROM public.merchant_applications
  WHERE pic_email = lower(p_email)
  ORDER BY created_at DESC
  LIMIT 1;
$$;