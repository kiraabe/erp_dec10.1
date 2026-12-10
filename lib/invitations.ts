import "server-only"

import { createHash } from "node:crypto"
import { z } from "zod"

import { pool } from "@/lib/db"

export async function getInvitation(tokenValue: unknown) {
  const token = z.string().regex(/^[a-f0-9]{64}$/).safeParse(tokenValue)
  if (!token.success) return null
  const tokenHash = createHash("sha256").update(token.data).digest("hex")
  try {
    const result = await pool.query<{ email: string; company_name: string; role_name: string; department_name: string | null }>(
      `SELECT i.email, c.name AS company_name, r.name AS role_name, d.name AS department_name
       FROM invitations i
       JOIN companies c ON c.id = i.company_id
       JOIN roles r ON r.id = i.role_id AND r.company_id = i.company_id
       LEFT JOIN departments d ON d.id = i.department_id AND d.company_id = i.company_id
       WHERE i.token_hash = $1 AND i.accepted_at IS NULL AND i.expires_at > now()`,
      [tokenHash]
    )
    return result.rows[0] ?? null
  } catch (error) {
    if (["42P01", "42703"].includes((error as { code?: string }).code ?? "")) return null
    throw error
  }
}
