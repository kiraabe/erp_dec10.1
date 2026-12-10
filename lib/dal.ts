import "server-only"
import { cache } from "react"
import { headers } from "next/headers"
import { notFound, redirect } from "next/navigation"

import { auth } from "@/lib/auth"
import { pool } from "@/lib/db"
import { hasPermission } from "@/lib/permissions"
import { companyModules, moduleForPermission, type CompanyModule } from "@/lib/modules"
import { env } from "@/lib/env"
import { resolveDepartmentHost } from "@/lib/department-host"

export const verifySession = cache(async () => {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) {
    redirect("/auth/login")
  }
  if (!session.user.is_active) {
    await pool.query('DELETE FROM session WHERE "userId" = $1', [session.user.id])
    redirect("/auth/login")
  }
  return session
})

type CurrentUserRow = {
  company_id: number
  company_name: string
  permissions: string[]
  role_name: string
}

async function getEnabledModules(companyId: number): Promise<CompanyModule[]> {
  try {
    const result = await pool.query<{ module_key: CompanyModule }>(
      "SELECT module_key FROM company_modules WHERE company_id = $1 AND enabled",
      [companyId]
    )
    return result.rows.map((row) => row.module_key)
  } catch (error) {
    if ((error as { code?: string }).code !== "42P01") throw error
    return companyModules.map((module) => module.key)
  }
}

export const getCurrentUser = cache(async () => {
  const session = await verifySession()
  const result = await pool.query<CurrentUserRow>(
    `SELECT c.id AS company_id, c.name AS company_name, r.permissions, r.name AS role_name
     FROM "user" u
     JOIN companies c ON c.id = u.company_id
     JOIN roles r ON r.id = u.role_id AND r.company_id = u.company_id
     WHERE u.id = $1 AND u.is_active`,
    [session.user.id]
  )
  const row = result.rows[0]
  if (!row) {
    throw new Error("Forbidden")
  }

  let departmentModuleKey: CompanyModule | null = null
  if (env.APP_ROOT_DOMAIN) {
    const companies = await pool.query<{ id: number; name: string }>(
      "SELECT id, name FROM companies"
    )
    const host = resolveDepartmentHost(
      (await headers()).get("host"),
      env.APP_ROOT_DOMAIN,
      companies.rows
    )
    if (host.status === "invalid") notFound()
    if (host.status === "department") {
      if (host.companyId !== row.company_id) notFound()
      departmentModuleKey = host.moduleKey
    }
  }

  return {
    name: session.user.name,
    userId: session.user.id,
    companyId: row.company_id,
    email: session.user.email,
    image: session.user.image ?? "",
    companyName: row.company_name,
    permissions: row.permissions,
    roleName: row.role_name,
    departmentModuleKey,
    enabledModules: await getEnabledModules(row.company_id),
  }
})

export const requirePermission = cache(async (key: string) => {
  const user = await getCurrentUser()
  const featureModule = moduleForPermission(key)
  if (user.departmentModuleKey && featureModule !== user.departmentModuleKey) notFound()
  if (featureModule && !user.enabledModules.includes(featureModule)) redirect("/dashboard")
  if (!hasPermission(user.permissions, key)) redirect("/dashboard")
  return user
})
