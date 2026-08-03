ALTER TABLE public.submissions ADD COLUMN IF NOT EXISTS image_path text;

CREATE POLICY "Anyone can upload submission images"
ON storage.objects FOR INSERT TO anon, authenticated
WITH CHECK (bucket_id = 'submission-images');

CREATE POLICY "Admins can read submission images"
ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'submission-images' AND public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete submission images"
ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'submission-images' AND public.has_role(auth.uid(), 'admin'));