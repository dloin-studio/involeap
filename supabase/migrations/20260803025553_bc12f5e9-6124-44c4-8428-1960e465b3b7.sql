DROP POLICY IF EXISTS "Anyone can submit" ON public.submissions;

CREATE POLICY "Anyone can submit for review"
ON public.submissions
FOR INSERT
TO anon, authenticated
WITH CHECK (
  submission_type IN ('event', 'opportunity')
  AND review_state = 'new'
  AND admin_notes IS NULL
  AND length(btrim(title)) BETWEEN 3 AND 200
  AND (slug IS NULL OR length(slug) <= 150)
  AND (category IS NULL OR length(category) <= 80)
  AND contact_email IS NOT NULL
  AND contact_email ~* '^[^@\s]+@[^@\s]+\.[a-z]{2,}$'
  AND length(contact_email) <= 255
  AND (organizer IS NULL OR length(organizer) <= 200)
  AND (short_description IS NULL OR length(short_description) <= 300)
  AND (long_description IS NULL OR length(long_description) <= 20000)
  AND (languages IS NULL OR length(languages) <= 200)
  AND (eligible_countries IS NULL OR length(eligible_countries) <= 300)
  AND (duration IS NULL OR length(duration) <= 120)
  AND (event_format IS NULL OR event_format IN ('In person', 'Online', 'Hybrid'))
  AND (status IN ('upcoming', 'ongoing', 'ended'))
  AND (application_status IS NULL OR application_status IN ('open', 'closed', 'coming soon'))
  AND (image_url IS NULL OR (image_url ~* '^https?://' AND length(image_url) <= 500))
  AND (registration_url IS NULL OR (registration_url ~* '^https?://' AND length(registration_url) <= 500))
  AND (image_path IS NULL OR length(image_path) <= 300)
);