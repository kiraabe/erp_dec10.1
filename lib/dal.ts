import "server-only"
import { cache } from "react"
import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { auth } from "@/lib/auth"
import { pool } from "@/lib/db"
import { hasPermission } from "@/lib/permissions"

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
  company_name: string
  role_name: string
  permissions: string[]
}

export const getCurrentUser = cache(async () => {
  const session = await verifySession()
  const result = await pool.query<CurrentUserRow>(
    `SELECT c.name AS company_name, r.name AS role_name, r.permissions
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
  return {
    name: session.user.name,
    email: session.user.email,
    image: session.user.image ?? "",
    companyName: row.company_name,
    roleName: row.role_name,
    permissions: row.permissions,
  }
})

export const requirePermission = cache(async (key: string) => {
  const user = await getCurrentUser()
  if (!hasPermission(user.permissions, key)) {
    throw new Error("Forbidden")
  }
  return user
})
