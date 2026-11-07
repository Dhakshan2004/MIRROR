CREATE TABLE public.registrations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  registration_id text UNIQUE NOT NULL,
  full_name text NOT NULL,
  college_name text NOT NULL,
  department text NOT NULL,
  year_of_study text NOT NULL,
  mobile text UNIQUE NOT NULL,
  email text NOT NULL,
  events jsonb NOT NULL DEFAULT '[]'::jsonb,
  utr text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  verify_token text NOT NULL DEFAULT encode(gen_random_bytes(16),'hex'),
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT ALL ON public.registrations TO service_role;

ALTER TABLE public.registrations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Service role manages registrations" ON public.registrations FOR ALL TO service_role USING (true) WITH CHECK (true);

CREATE SEQUENCE IF NOT EXISTS public.registration_number_seq START 1001;

CREATE OR REPLACE FUNCTION public.submit_registration(p_payload jsonb)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_registration_id text;
  v_events jsonb := p_payload->'events';
BEGIN
  IF v_events IS NULL OR jsonb_array_length(v_events) < 1 OR jsonb_array_length(v_events) > 2 THEN
    RAISE EXCEPTION 'INVALID_EVENT_COUNT';
  END IF;
  IF length(coalesce(p_payload->>'utr','')) <> 12 OR NOT (p_payload->>'utr' ~ '^[0-9]{12}$') THEN
    RAISE EXCEPTION 'INVALID_UTR';
  END IF;
  IF NOT (p_payload->>'mobile' ~ '^[0-9]{10}$') THEN
    RAISE EXCEPTION 'INVALID_MOBILE';
  END IF;
  IF EXISTS (SELECT 1 FROM public.registrations WHERE mobile = p_payload->>'mobile') THEN
    RAISE EXCEPTION 'DUPLICATE_MOBILE';
  END IF;
  INSERT INTO public.registrations (registration_id, full_name, college_name, department, year_of_study, mobile, email, events, utr, status, verify_token)
  VALUES (
    'MIRROR-2K26-' || nextval('public.registration_number_seq')::text,
    p_payload->>'full_name',
    p_payload->>'college_name',
    p_payload->>'department',
    p_payload->>'year_of_study',
    p_payload->>'mobile',
    p_payload->>'email',
    v_events,
    p_payload->>'utr',
    'pending',
    encode(gen_random_bytes(16),'hex')
  )
  RETURNING registrations.registration_id INTO v_registration_id;
  RETURN v_registration_id;
END;
$$;

GRANT EXECUTE ON FUNCTION public.submit_registration(jsonb) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.lookup_registration(p_registration_id text DEFAULT NULL, p_mobile text DEFAULT NULL)
RETURNS TABLE (
  registration_id text,
  full_name text,
  college_name text,
  department text,
  year_of_study text,
  mobile text,
  email text,
  events jsonb,
  status text,
  verify_token text,
  created_at timestamptz
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT r.registration_id, r.full_name, r.college_name, r.department, r.year_of_study, r.mobile, r.email, r.events, r.status, r.verify_token, r.created_at
  FROM public.registrations r
  WHERE (p_registration_id IS NOT NULL AND upper(trim(r.registration_id)) = upper(trim(p_registration_id)))
     OR (p_mobile IS NOT NULL AND r.mobile = p_mobile)
  ORDER BY r.created_at DESC
  LIMIT 1;
$$;

GRANT EXECUTE ON FUNCTION public.lookup_registration(text,text) TO anon, authenticated;