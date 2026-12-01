-- Username sign-in now happens in the username-login edge function (service role).
-- Nobody else should be able to turn a username into an email.
revoke execute on function public.email_for_login(text) from public, anon, authenticated;
-- Trigger functions run from their triggers; they never need to be called through the API.
revoke execute on function public.dsr_after_insert() from public, anon, authenticated;
revoke execute on function public.dsr_after_update() from public, anon, authenticated;
revoke execute on function public.dsr_before_insert() from public, anon, authenticated;
revoke execute on function public.dsr_before_update() from public, anon, authenticated;
