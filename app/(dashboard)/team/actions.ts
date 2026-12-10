"use server"

import { createHash, randomBytes } from "node:crypto"
import { headers } from "next/headers"
import { revalidatePath } from "next/cache"
import { z } from "zod"

import { pool } from "@/lib/db"
import { requirePermission } from "@/lib/dal"
import { companyModules } from "@/lib/modules"
import { canAssignRole } from "@/lib/roles"

const idSchema = z.coerce.number().int().positive()
const departmentSchema = z.string().trim().min(1).max(80)
const inviteSchema = z.object({
  email: z.email().trim().toLowerCase(),
  roleId: idSchema,
  departmentId: z.union([idSchema, z.literal("")]).optional(),
})

async function requireUsersManager() {
  return requirePermission("users.manage")
}

export async function createInvitation(input: unknown) {
  const actor = await requireUsersManager()
  const parsed = inviteSchema.safeParse(input)
  if (!parsed.success) return { error: "Enter a valid email, role, and department." }

  const { email, roleId } = parsed.data
  const departmentId = parsed.data.departmentId ? Number(parsed.data.departmentId) : null
  const roleResult = await pool.query<{ name: string; permissions: string[] }>(
    "SELECT name, permissions FROM roles WHERE id = $1 AND company_id = $2",
    [roleId, actor.companyId]
  )
  const role = roleResult.rows[0]
  if (!role) return { error: "Choose a role from your company." }
  if (!canAssignRole(actor.permissions, role.permissions) || (role.name === "Owner" && actor.roleName !== "Owner")) {
    return { error: "Only an Owner can invite another Owner." }
  }
  if (departmentId) {
    const department = await pool.query("SELECT 1 FROM departments WHERE id = $1 AND company_id = $2", [departmentId, actor.companyId])
    if (!department.rowCount) return { error: "Choose a department from your company." }
  }
  const existing = await pool.query('SELECT 1 FROM "user" WHERE company_id = $1 AND lower(email) = $2', [actor.companyId, email])
  if (existing.rowCount) return { error: "An account with this email already exists." }
  const pending = await pool.query(
    "SELECT 1 FROM invitations WHERE company_id = $1 AND lower(email) = $2 AND accepted_at IS NULL AND expires_at > now()",
    [actor.companyId, email]
  )
  if (pending.rowCount) return { error: "A valid invitation already exists for this email." }

  const requestHeaders = await headers()
  const origin = process.env.BETTER_AUTH_URL || requestHeaders.get("origin")
  if (!origin) return { error: "Could not create the invitation link." }
  const token = randomBytes(32).toString("hex")
  const link = new URL(`/invite/${token}`, origin).toString()
  const tokenHash = createHash("sha256").update(token).digest("hex")
  try {
    await pool.query(
      `INSERT INTO invitations (company_id, email, role_id, department_id, token_hash, expires_at)
       VALUES ($1, $2, $3, $4, $5, now() + interval '7 days')`,
      [actor.companyId, email, roleId, departmentId, tokenHash]
    )
  } catch (error) {
    if (["42P01", "42703"].includes((error as { code?: string }).code ?? "")) {
      return { error: "Migration 0006 must be applied before creating invitations." }
    }
    throw error
  }
  revalidatePath("/team")
  return { link }
}

export async function updateMember(input: unknown) {
  const actor = await requireUsersManager()
  const parsed = z.object({ id: idSchema, roleId: idSchema, departmentId: z.union([idSchema, z.literal("")]).optional() }).safeParse(input)
  if (!parsed.success) return { error: "Choose a valid role and department." }
  const { id, roleId } = parsed.data
  const departmentId = parsed.data.departmentId ? Number(parsed.data.departmentId) : null
  const client = await pool.connect()
  try {
    await client.query("BEGIN")
    const targetResult = await client.query<{ role_name: string; role_id: number }>(
      `SELECT r.name AS role_name, u.role_id FROM "user" u JOIN roles r ON r.id = u.role_id AND r.company_id = u.company_id
       WHERE u.id = $1 AND u.company_id = $2 FOR UPDATE OF u`,
      [id, actor.companyId]
    )
    if (!targetResult.rowCount) {
      await client.query("ROLLBACK")
      return { error: "User not found." }
    }
    const roleResult = await client.query<{ name: string; permissions: string[] }>(
      "SELECT name, permissions FROM roles WHERE id = $1 AND company_id = $2",
      [roleId, actor.companyId]
    )
    const role = roleResult.rows[0]
    if (!role) {
      await client.query("ROLLBACK")
      return { error: "Choose a role from your company." }
    }
    const changesRole = roleId !== targetResult.rows[0].role_id
    if (String(id) === actor.userId && changesRole) {
      await client.query("ROLLBACK")
      return { error: "You cannot change your own role." }
    }
    if (changesRole && (!canAssignRole(actor.permissions, role.permissions) || ((role.name === "Owner" || targetResult.rows[0].role_name === "Owner") && actor.roleName !== "Owner"))) {
      await client.query("ROLLBACK")
      return { error: "Only an Owner can assign or change an Owner." }
    }
    if (departmentId) {
      const department = await client.query("SELECT 1 FROM departments WHERE id = $1 AND company_id = $2", [departmentId, actor.companyId])
      if (!department.rowCount) {
        await client.query("ROLLBACK")
        return { error: "Choose a department from your company." }
      }
    }
    await client.query(
      'UPDATE "user" SET role_id = $1, department_id = $2, role = CASE WHEN role_id <> $1 THEN CASE WHEN $3 = \'Owner\' THEN \'admin\' ELSE \'staff\' END ELSE role END WHERE id = $4 AND company_id = $5',
      [roleId, departmentId, role.name, id, actor.companyId]
    )
    await client.query("COMMIT")
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {})
    throw error
  } finally {
    client.release()
  }
  revalidatePath("/team")
  return { success: true }
}

export async function setMemberActive(idValue: unknown, activeValue: unknown) {
  const actor = await requireUsersManager()
  const id = idSchema.safeParse(idValue)
  const active = z.boolean().safeParse(activeValue)
  if (!id.success) return { error: "User not found." }
  if (!active.success) return { error: "Choose a valid account status." }
  if (!active.data && String(id.data) === actor.userId) return { error: "You cannot deactivate yourself." }
  const client = await pool.connect()
  try {
    await client.query("BEGIN")
    const target = await client.query<{ role_name: string }>(
      `SELECT r.name AS role_name FROM "user" u JOIN roles r ON r.id = u.role_id AND r.company_id = u.company_id
       WHERE u.id = $1 AND u.company_id = $2 FOR UPDATE OF u`,
      [id.data, actor.companyId]
    )
    if (!target.rowCount) {
      await client.query("ROLLBACK")
      return { error: "User not found." }
    }
    if (target.rows[0].role_name === "Owner" && actor.roleName !== "Owner") {
      await client.query("ROLLBACK")
      return { error: "Only an Owner can change another Owner's account status." }
    }
    const result = await client.query<{ id: number }>(
      'UPDATE "user" SET is_active = $1 WHERE id = $2 AND company_id = $3 RETURNING id',
      [active.data, id.data, actor.companyId]
    )
    if (!result.rowCount) {
      await client.query("ROLLBACK")
      return { error: "User not found." }
    }
    if (!active.data) {
      await client.query(
        `DELETE FROM session s USING "user" u
         WHERE s."userId" = u.id AND u.id = $1 AND u.company_id = $2`,
        [id.data, actor.companyId]
      )
    }
    await client.query("COMMIT")
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {})
    throw error
  } finally {
    client.release()
  }
  revalidatePath("/team")
  return { success: true }
}

export async function createDepartment(nameValue: unknown) {
  const actor = await requireUsersManager()
  const name = departmentSchema.safeParse(nameValue)
  if (!name.success) return { error: "Department names must be 1–80 characters." }
  const result = await pool.query(
    "INSERT INTO departments (company_id, name) VALUES ($1, $2) ON CONFLICT (company_id, name) DO NOTHING RETURNING id",
    [actor.companyId, name.data]
  )
  if (!result.rowCount) return { error: "That department already exists." }
  revalidatePath("/team")
  return { success: true }
}

export async function renameDepartment(idValue: unknown, nameValue: unknown) {
  const actor = await requireUsersManager()
  const id = idSchema.safeParse(idValue)
  const name = departmentSchema.safeParse(nameValue)
  if (!id.success || !name.success) return { error: "Enter a valid department name." }
  const result = await pool.query(
    `UPDATE departments d SET name = $1
     WHERE d.id = $2 AND d.company_id = $3
       AND NOT EXISTS (
         SELECT 1 FROM departments other
         WHERE other.company_id = d.company_id AND lower(other.name) = lower($1) AND other.id <> d.id
       )
     RETURNING d.id`,
    [name.data, id.data, actor.companyId]
  )
  if (!result.rowCount) return { error: "Department not found or name already exists." }
  revalidatePath("/team")
  return { success: true }
}

export async function deleteDepartment(idValue: unknown) {
  const actor = await requireUsersManager()
  const id = idSchema.safeParse(idValue)
  if (!id.success) return { error: "Department not found." }
  const client = await pool.connect()
  try {
    await client.query("BEGIN")
    const department = await client.query("SELECT id FROM departments WHERE id = $1 AND company_id = $2 FOR UPDATE", [id.data, actor.companyId])
    if (!department.rowCount) {
      await client.query("ROLLBACK")
      return { error: "Department not found." }
    }
    const usage = await client.query(
      `SELECT EXISTS (SELECT 1 FROM "user" WHERE department_id = $1 AND company_id = $2)
          OR EXISTS (SELECT 1 FROM invitations WHERE department_id = $1 AND company_id = $2) AS in_use`,
      [id.data, actor.companyId]
    )
    if (usage.rows[0].in_use) {
      await client.query("ROLLBACK")
      return { error: "This department is assigned to users or pending invitations." }
    }
    await client.query("DELETE FROM departments WHERE id = $1 AND company_id = $2", [id.data, actor.companyId])
    await client.query("COMMIT")
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {})
    throw error
  } finally {
    client.release()
  }
  revalidatePath("/team")
  return { success: true }
}

export async function setCompanyModule(moduleValue: unknown, enabledValue: unknown) {
  const actor = await requireUsersManager()
  if (actor.roleName !== "Owner") return { error: "Only an Owner can change company modules." }
  const enabled = z.boolean().safeParse(enabledValue)
  if (!enabled.success) return { error: "Choose a valid module status." }
  const selectedModule = companyModules.find((item) => item.key === moduleValue)
  if (!selectedModule) return { error: "Choose a valid module." }
  try {
    const result = await pool.query(
      "UPDATE company_modules SET enabled = $1 WHERE company_id = $2 AND module_key = $3",
      [enabled.data, actor.companyId, selectedModule.key]
    )
    if (!result.rowCount) return { error: "Migration 0006 must be applied before changing modules." }
  } catch (error) {
    if ((error as { code?: string }).code === "42P01") {
      return { error: "Migration 0006 must be applied before changing modules." }
    }
    throw error
  }
  revalidatePath("/team")
  revalidatePath("/dashboard")
  return { success: true }
}
