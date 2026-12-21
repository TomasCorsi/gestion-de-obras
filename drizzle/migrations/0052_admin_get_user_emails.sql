CREATE OR REPLACE FUNCTION public.admin_get_user_emails()
RETURNS TABLE(user_id uuid, email text)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, auth
AS $$
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin'::public.app_role) THEN
    RAISE EXCEPTION 'Forbidden: admin role required' USING ERRCODE = '42501';
  END IF;

  RETURN QUERY
  SELECT u.id AS user_id, u.email::text AS email
  FROM auth.users u;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.admin_get_user_emails() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_get_user_emails() TO authenticated, service_role;