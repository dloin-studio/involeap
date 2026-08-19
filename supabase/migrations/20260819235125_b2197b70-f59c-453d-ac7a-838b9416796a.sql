ALTER TABLE public.submissions
  ADD COLUMN IF NOT EXISTS tagline text,
  ADD COLUMN IF NOT EXISTS founded_on text,
  ADD COLUMN IF NOT EXISTS instagram_url text,
  ADD COLUMN IF NOT EXISTS server_type text,
  ADD COLUMN IF NOT EXISTS server_link text,
  ADD COLUMN IF NOT EXISTS website_url text,
  ADD COLUMN IF NOT EXISTS linkedin_url text,
  ADD COLUMN IF NOT EXISTS twitter_url text,
  ADD COLUMN IF NOT EXISTS youtube_url text,
  ADD COLUMN IF NOT EXISTS organizer_role text,
  ADD COLUMN IF NOT EXISTS organizer_photo_path text,
  ADD COLUMN IF NOT EXISTS other_organizers text,
  ADD COLUMN IF NOT EXISTS other_organizer_photo_paths text[];

DROP POLICY IF EXISTS "Anyone can submit for review" ON public.submissions;

CREATE POLICY "Anyone can submit for review"
ON public.submissions
FOR INSERT
WITH CHECK (
  submission_type = ANY (ARRAY['event','opportunity','club'])
  AND review_state = 'new'
  AND admin_notes IS NULL
  AND length(btrim(title)) >= 3 AND length(btrim(title)) <= 200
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
  AND (event_format IS NULL OR event_format = ANY (ARRAY['In person','Online','Hybrid']))
  AND status = ANY (ARRAY['upcoming','ongoing','ended'])
  AND (application_status IS NULL OR application_status = ANY (ARRAY['open','closed','coming soon']))
  AND (image_url IS NULL OR (image_url ~* '^https?://' AND length(image_url) <= 500))
  AND (registration_url IS NULL OR (registration_url ~* '^https?://' AND length(registration_url) <= 500))
  AND (image_path IS NULL OR length(image_path) <= 300)
  AND (tagline IS NULL OR length(tagline) <= 200)
  AND (founded_on IS NULL OR length(founded_on) <= 60)
  AND (server_type IS NULL OR length(server_type) <= 80)
  AND (organizer_role IS NULL OR length(organizer_role) <= 120)
  AND (other_organizers IS NULL OR length(other_organizers) <= 2000)
  AND (organizer_photo_path IS NULL OR length(organizer_photo_path) <= 300)
  AND (other_organizer_photo_paths IS NULL OR array_length(other_organizer_photo_paths, 1) <= 20)
  AND (instagram_url IS NULL OR (instagram_url ~* '^https?://' AND length(instagram_url) <= 500))
  AND (server_link IS NULL OR (server_link ~* '^https?://' AND length(server_link) <= 500))
  AND (website_url IS NULL OR (website_url ~* '^https?://' AND length(website_url) <= 500))
  AND (linkedin_url IS NULL OR (linkedin_url ~* '^https?://' AND length(linkedin_url) <= 500))
  AND (twitter_url IS NULL OR (twitter_url ~* '^https?://' AND length(twitter_url) <= 500))
  AND (youtube_url IS NULL OR (youtube_url ~* '^https?://' AND length(youtube_url) <= 500))
);