-- Adds the department roles to every existing company. Run after 0004_departments_roles_invitations.sql.
-- Existing roles are left untouched by ON CONFLICT.

BEGIN;

INSERT INTO roles (company_id, name, permissions)
SELECT c.id, r.name, r.permissions
FROM companies c
CROSS JOIN (VALUES
  ('Administrator', ARRAY['users.manage', 'settings.manage']::text[]),
  ('Accountant',    ARRAY['invoices.view', 'invoices.manage', 'payments.view', 'payments.manage', 'expenses.view', 'expenses.manage', 'reports.view']::text[]),
  ('Procurement',   ARRAY['suppliers.view', 'suppliers.manage', 'purchase_orders.view', 'purchase_orders.manage', 'products.view']::text[]),
  ('HR',            ARRAY['employees.view', 'employees.manage', 'attendance.view', 'attendance.manage', 'leave.view', 'leave.manage']::text[]),
  ('Manager',       ARRAY['reports.view', 'purchase_orders.view', 'purchase_orders.approve']::text[]),
  ('Employee',      ARRAY[]::text[])
) AS r(name, permissions)
ON CONFLICT (company_id, name) DO NOTHING;

COMMIT;
