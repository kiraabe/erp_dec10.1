import "server-only"

import { pool } from "@/lib/db"
import { requirePermission } from "@/lib/dal"
import { companyModules } from "@/lib/modules"

async function getCompanyModules(companyId: number) {
  try {
    const result = await pool.query<{ module_key: string; enabled: boolean }>(
      "SELECT module_key, enabled FROM company_modules WHERE company_id = $1",
      [companyId]
    )
    return { available: true, rows: result.rows }
  } catch (error) {
    if ((error as { code?: string }).code !== "42P01") throw error
    return { available: false, rows: [] }
  }
}

export async function getUsersRolesData() {
  const actor = await requirePermission("users.manage")
  const [members, roles, departments, invitations, modules] = await Promise.all([
    pool.query(`
      SELECT u.id, u.name, u.email, u.is_active, u."createdAt" AS created_at,
             u.role_id, u.department_id, r.name AS role_name, d.name AS department_name
      FROM "user" u
      JOIN roles r ON r.id = u.role_id AND r.company_id = u.company_id
      LEFT JOIN departments d ON d.id = u.department_id AND d.company_id = u.company_id
      WHERE u.company_id = $1
      ORDER BY u.name
    `, [actor.companyId]),
    pool.query("SELECT id, name FROM roles WHERE company_id = $1 ORDER BY name", [actor.companyId]),
    pool.query(`
      SELECT d.id, d.name, COUNT(u.id)::int AS member_count
      FROM departments d
      LEFT JOIN "user" u ON u.department_id = d.id AND u.company_id = d.company_id
      WHERE d.company_id = $1
      GROUP BY d.id
      ORDER BY d.name
    `, [actor.companyId]),
    pool.query(`
      SELECT id, email, expires_at, accepted_at
      FROM invitations
      WHERE company_id = $1 AND expires_at > now()
      ORDER BY created_at DESC
    `, [actor.companyId]),
    getCompanyModules(actor.companyId),
  ])

  return {
    currentUserId: actor.userId,
    isOwner: actor.roleName === "Owner",
    moduleSettingsAvailable: modules.available,
    members: members.rows,
    roles: roles.rows,
    departments: departments.rows,
    invitations: invitations.rows,
    modules: companyModules.map((module) => ({
      ...module,
      enabled: modules.rows.find((row) => row.module_key === module.key)?.enabled ?? true,
    })),
  }
}
