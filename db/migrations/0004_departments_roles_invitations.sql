-- Departments, company roles with permissions, role_id and department_id on "user", and invitations.
-- Run after 0003_roles_and_rls.sql.

BEGIN;

CREATE TABLE departments (
  id         integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  company_id integer NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  name       text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (company_id, name),
  UNIQUE (id, company_id)
);

CREATE TABLE roles (
  id          integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  company_id  integer NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  name        text NOT NULL,
  permissions text[] NOT NULL DEFAULT '{}',
  created_at  timestamptz NOT NULL DEFAULT now(),
  UNIQUE (company_id, name),
  UNIQUE (id, company_id)
);

INSERT INTO roles (company_id, name, permissions)
SELECT c.id, r.name, r.permissions
FROM companies c
CROSS JOIN (VALUES
  ('Owner',     ARRAY['*']::text[]),
  ('Sales',     ARRAY['customers.view', 'customers.manage', 'invoices.view', 'invoices.manage', 'products.view']::text[]),
  ('Inventory', ARRAY['products.view', 'products.manage', 'stock.view', 'stock.manage']::text[]),
  ('Viewer',    ARRAY['products.view', 'stock.view', 'customers.view', 'invoices.view']::text[])
) AS r(name, permissions);

ALTER TABLE "user"
  ADD COLUMN role_id       integer,
  ADD COLUMN department_id integer,
  ADD FOREIGN KEY (role_id, company_id) REFERENCES roles (id, company_id),
  ADD FOREIGN KEY (department_id, company_id) REFERENCES departments (id, company_id);

CREATE TABLE invitations (
  id            integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  company_id    integer NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  email         text NOT NULL,
  role_id       integer NOT NULL,
  department_id integer,
  token         text NOT NULL UNIQUE,
  expires_at    timestamptz NOT NULL,
  accepted_at   timestamptz,
  created_at    timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (role_id, company_id) REFERENCES roles (id, company_id),
  FOREIGN KEY (department_id, company_id) REFERENCES departments (id, company_id)
);

UPDATE "user" u
SET role_id = r.id
FROM roles r
WHERE r.company_id = u.company_id
  AND r.name = CASE WHEN u.role = 'admin' THEN 'Owner' ELSE 'Viewer' END;

ALTER TABLE departments enable row level security;
ALTER TABLE roles enable row level security;
ALTER TABLE invitations enable row level security;

REVOKE ALL ON departments, roles, invitations FROM anon, authenticated;

COMMIT;
