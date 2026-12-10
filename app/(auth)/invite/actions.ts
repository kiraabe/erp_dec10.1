"use server"

import { createHash } from "node:crypto"
import { hashPassword } from "better-auth/crypto"
import { z } from "zod"

import { pool } from "@/lib/db"

const inviteSchema = z.object({
  token: z.string().regex(/^[a-f0-9]{64}$/),
  name: z.string().trim().min(1, "Enter your name.").max(120),
  password: z.string().min(8, "Password must be at least 8 characters.").max(128),
})

export async function acceptInvitation(input: unknown) {
  const parsed = inviteSchema.safeParse(input)
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check your details." }

  const tokenHash = createHash("sha256").update(parsed.data.token).digest("hex")
  const passwordHash = await hashPassword(parsed.data.password)
  const client = await pool.connect()
  try {
    await client.query("BEGIN")
    const invitation = await client.query<{
      id: number
      email: string
      company_id: number
      role_id: number
      role_name: string
      department_id: number | null
    }>(
      `SELECT i.id, i.email, i.company_id, i.role_id, r.name AS role_name, i.department_id
       FROM invitations i
       JOIN roles r ON r.id = i.role_id AND r.company_id = i.company_id
       WHERE i.token_hash = $1 AND i.accepted_at IS NULL AND i.expires_at > now()
       FOR UPDATE OF i`,
      [tokenHash]
    )
    const invite = invitation.rows[0]
    if (!invite) {
      await client.query("ROLLBACK")
      return { error: "This invitation is invalid or has expired." }
    }

    const user = await client.query<{ id: number }>(
      `INSERT INTO "user" (name, email, "emailVerified", company_id, role, role_id, department_id, is_active)
       VALUES ($1, $2, true, $3, $4, $5, $6, true)
       RETURNING id`,
      [parsed.data.name, invite.email, invite.company_id, invite.role_name === "Owner" ? "admin" : "staff", invite.role_id, invite.department_id]
    )
    await client.query(
      `INSERT INTO account ("accountId", "providerId", "userId", password)
       VALUES ($1, 'credential', $2, $3)`,
      [String(user.rows[0].id), user.rows[0].id, passwordHash]
    )
    await client.query("UPDATE invitations SET accepted_at = now() WHERE id = $1", [invite.id])
    await client.query("COMMIT")
    return { success: true }
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {})
    const code = (error as { code?: string }).code
    if (code === "23505") return { error: "An account with this email already exists." }
    if (code === "42703" || code === "42P01") return { error: "Migration 0006 must be applied before accepting invitations." }
    throw error
  } finally {
    client.release()
  }
}
