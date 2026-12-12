-- ============================================================================
-- Migration 004: Admin-Only Read & Delete Access for Contact Messages
-- Public (anon) visitors remain strictly blocked from reading contact_messages.
-- ============================================================================

DROP POLICY IF EXISTS "Admin can read contact messages" ON public.contact_messages;
CREATE POLICY "Admin can read contact messages"
  ON public.contact_messages
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "Admin can delete contact messages" ON public.contact_messages;
CREATE POLICY "Admin can delete contact messages"
  ON public.contact_messages
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

GRANT SELECT, DELETE ON public.contact_messages TO authenticated;

NOTIFY pgrst, 'reload schema';
