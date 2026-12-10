-- Store only hashed invitation tokens and configure company module availability.

BEGIN;

ALTER TABLE invitations ADD COLUMN token_hash text;
UPDATE invitations
SET token_hash = encode(sha256(convert_to(token, 'UTF8')), 'hex');
ALTER TABLE invitations ALTER COLUMN token_hash SET NOT NULL;
ALTER TABLE invitations ADD CONSTRAINT invitations_token_hash_key UNIQUE (token_hash);
ALTER TABLE invitations DROP COLUMN token;

CREATE TABLE company_modules (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  company_id integer NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  module_key text NOT NULL CHECK (module_key IN ('inventory', 'sales', 'purchasing', 'accounting', 'hr', 'logistics', 'production')),
  enabled boolean NOT NULL DEFAULT true,
  UNIQUE (company_id, module_key)
);

INSERT INTO company_modules (company_id, module_key)
SELECT c.id, m.module_key
FROM companies c
CROSS JOIN (VALUES
  ('inventory'), ('sales'), ('purchasing'), ('accounting'), ('hr'), ('logistics'), ('production')
) AS m(module_key)
ON CONFLICT (company_id, module_key) DO NOTHING;

INSERT INTO departments (company_id, name)
SELECT c.id, d.name
FROM companies c
CROSS JOIN (VALUES
  ('Inventory'), ('Sales'), ('Purchasing'), ('Accounting'), ('HR'), ('Logistics'), ('Production')
) AS d(name)
ON CONFLICT (company_id, name) DO NOTHING;

ALTER TABLE company_modules ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON company_modules FROM anon, authenticated;

COMMIT;
