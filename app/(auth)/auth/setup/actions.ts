"use server"

import { createHash, timingSafeEqual } from "node:crypto"
import { redirect } from "next/navigation"
import { hashPassword } from "better-auth/crypto"
import { z } from "zod"

import { pool } from "@/lib/db"
import { env } from "@/lib/env"
import { roleDefinitions } from "@/lib/roles"
import { companyModules } from "@/lib/modules"

const setupSchema = z.object({
  setupKey: z.string().min(1, "Enter the setup key."),
  companyName: z.string().trim().min(1, "Enter your company name.").max(120),
  name: z.string().trim().min(1, "Enter your name.").max(120),
  email: z.email("Enter a valid email address.").trim().toLowerCase(),
  password: z.string().min(8, "Password must be at least 8 characters.").max(128),
})

export type SetupState = { error?: string }

function setupKeyMatches(submitted: string, expected: string) {
  const submittedDigest = createHash("sha256").update(submitted).digest()
  const expectedDigest = createHash("sha256").update(expected).digest()
  return timingSafeEqual(submittedDigest, expectedDigest)
}

export async function createOwner(
  _previous: SetupState,
  formData: FormData
): Promise<SetupState> {
  const parsed = setupSchema.safeParse({
    setupKey: formData.get("setupKey"),
    companyName: formData.get("companyName"),
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  })
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message }
  }

  const expectedSetupKey = env.SETUP_KEY
  if (!expectedSetupKey) {
    return { error: "Setup is not available. Ask your administrator to configure it." }
  }
  if (!setupKeyMatches(parsed.data.setupKey, expectedSetupKey)) {
    return { error: "Invalid setup key." }
  }

  const { companyName, name, email, password } = parsed.data
  const passwordHash = await hashPassword(password)

  const client = await pool.connect()
  try {
    await client.query("BEGIN")
    await client.query("SELECT pg_advisory_xact_lock(hashtext('owner-setup'))")

    const existing = await client.query(
      `SELECT 1 FROM "user" u
       JOIN roles r ON r.id = u.role_id AND r.company_id = u.company_id
       WHERE r.name = 'Owner'
       LIMIT 1`
    )
    if (existing.rowCount) {
      await client.query("ROLLBACK")
      return { error: "Setup is already complete. Please sign in." }
    }

    const company = await client.query<{ id: number }>(
      "INSERT INTO companies (name) VALUES ($1) RETURNING id",
      [companyName]
    )
    const companyId = company.rows[0].id

    for (const role of roleDefinitions) {
      await client.query(
        "INSERT INTO roles (company_id, name, permissions) VALUES ($1, $2, $3)",
        [companyId, role.name, role.permissions]
      )
    }
    const moduleTable = await client.query<{ available: boolean }>(
      "SELECT to_regclass('public.company_modules') IS NOT NULL AS available"
    )
    if (moduleTable.rows[0].available) {
      for (const companyModule of companyModules) {
        await client.query(
          "INSERT INTO company_modules (company_id, module_key) VALUES ($1, $2)",
          [companyId, companyModule.key]
        )
      }
    }

    const user = await client.query<{ id: number }>(
      `INSERT INTO "user" (name, email, "emailVerified", company_id, role_id, is_active)
       VALUES ($1, $2, true, $3,
         (SELECT id FROM roles WHERE company_id = $3 AND name = 'Owner'), true)
       RETURNING id`,
      [name, email, companyId]
    )
    const userId = user.rows[0].id

    await client.query(
      `INSERT INTO account ("accountId", "providerId", "userId", password)
       VALUES ($1, 'credential', $2, $3)`,
      [String(userId), userId, passwordHash]
    )

    await client.query("COMMIT")
  } catch (error) {
    await client.query("ROLLBACK")
    if ((error as { code?: string }).code === "23505") {
      return { error: "An account with this email already exists." }
    }
    throw error
  } finally {
    client.release()
  }

  redirect("/auth/login/")
}
