-- Roles and active flag on "user", and row level security on all auth tables.
-- Run after 0002_companies_and_users.sql. The app connects as the table owner, so it is unaffected by RLS.

ALTER TABLE "user"
  ADD COLUMN role text NOT NULL DEFAULT 'staff' CHECK (role IN ('admin', 'manager', 'staff')),
  ADD COLUMN is_active boolean NOT NULL DEFAULT true;

ALTER TABLE companies enable row level security;
ALTER TABLE "user" enable row level security;
ALTER TABLE session enable row level security;
ALTER TABLE account enable row level security;
ALTER TABLE verification enable row level security;
