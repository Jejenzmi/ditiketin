-- Create storage bucket for merchant documents
INSERT INTO storage.buckets (id, name, public) VALUES ('merchant-documents', 'merchant-documents', false);

-- RLS: Users can upload their own documents
CREATE POLICY "Users can upload own merchant docs"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'merchant-documents' AND (storage.foldername(name))[1] = auth.uid()::text);

-- RLS: Users can view their own documents
CREATE POLICY "Users can view own merchant docs"
ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'merchant-documents' AND (storage.foldername(name))[1] = auth.uid()::text);

-- RLS: Superadmins can view all merchant docs
CREATE POLICY "Superadmins can view all merchant docs"
ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'merchant-documents' AND public.has_role(auth.uid(), 'superadmin'::public.app_role));

-- Add columns for document URLs
ALTER TABLE public.merchant_applications
ADD COLUMN ktp_file_url text,
ADD COLUMN npwp_file_url text;
