ALTER TABLE public.submissions DROP CONSTRAINT IF EXISTS submissions_submission_type_check;
ALTER TABLE public.submissions
  ADD CONSTRAINT submissions_submission_type_check
  CHECK (submission_type IN ('event', 'opportunity', 'club'));