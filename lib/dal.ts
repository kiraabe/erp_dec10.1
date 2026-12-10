import "server-only"
import { cache } from "react"
import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { auth } from "@/lib/auth"
import { pool } from "@/lib/db"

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

export const requireAdmin = cache(async () => {
  const session = await verifySession()
  if (session.user.role !== "admin") {
    throw new Error("Forbidden")
  }
  return session
})
