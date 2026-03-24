
-- Table for merchant registration applications
CREATE TABLE public.merchant_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE,
  company_name text NOT NULL,
  company_address text,
  ktp_number text NOT NULL,
  npwp_number text,
  pic_name text NOT NULL,
  pic_phone text NOT NULL,
  pic_email text NOT NULL,
  business_type text,
  status text NOT NULL DEFAULT 'pending',
  rejection_reason text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.merchant_applications ENABLE ROW LEVEL SECURITY;

-- Users can view their own application
CREATE POLICY "Users can view own application"
  ON public.merchant_applications FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

-- Users can insert their own application
CREATE POLICY "Users can insert own application"
  ON public.merchant_applications FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

-- Superadmins can view all applications
CREATE POLICY "Superadmins can view all applications"
  ON public.merchant_applications FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'superadmin'));

-- Superadmins can update applications
CREATE POLICY "Superadmins can update applications"
  ON public.merchant_applications FOR UPDATE
  TO authenticated
  USING (public.has_role(auth.uid(), 'superadmin'))
  WITH CHECK (public.has_role(auth.uid(), 'superadmin'));

-- Trigger for updated_at
CREATE TRIGGER update_merchant_applications_updated_at
  BEFORE UPDATE ON public.merchant_applications
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();
