
-- Deny all direct access to the List table from client-side
-- The edge function uses service_role_key which bypasses RLS

CREATE POLICY "Deny all select on List"
  ON public."List" FOR SELECT
  USING (false);

CREATE POLICY "Deny all insert on List"
  ON public."List" FOR INSERT
  WITH CHECK (false);

CREATE POLICY "Deny all update on List"
  ON public."List" FOR UPDATE
  USING (false);

CREATE POLICY "Deny all delete on List"
  ON public."List" FOR DELETE
  USING (false);
