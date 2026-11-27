-- =====================================================================
-- Table privileges for the Data API.
-- Newer Supabase projects no longer grant table access to the API roles
-- automatically, so signed-in users (role "authenticated") get it here.
-- What each user can actually see or change is still decided by the RLS
-- policies in 0001_schema.sql. Guests (role "anon") get nothing.
-- =====================================================================

grant usage on schema public to authenticated;

grant select, insert, update, delete on all tables in schema public to authenticated;
grant execute on all functions in schema public to authenticated;

-- The owner-rights views and admin RPC stay closed to guests.
revoke all on all tables in schema public from anon;
revoke execute on all functions in schema public from anon;

-- Tables/functions created later get the same defaults.
alter default privileges in schema public grant select, insert, update, delete on tables to authenticated;
alter default privileges in schema public grant execute on functions to authenticated;
