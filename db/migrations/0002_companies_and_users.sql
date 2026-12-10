-- Companies, and the company each Better Auth user belongs to.
-- Run after 0001_better_auth_core.sql. Requires that "user" is empty, since company_id is NOT NULL.

CREATE TABLE companies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE "user"
  ADD COLUMN company_id uuid NOT NULL REFERENCES companies(id) ON DELETE RESTRICT;

CREATE INDEX user_company_id_idx ON "user" (company_id);
