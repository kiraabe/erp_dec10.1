import { randomUUID } from "node:crypto"

import { hashPassword } from "better-auth/crypto"

import { pool } from "@/lib/db"
import { getAdminSeedEnv } from "@/lib/env"

async function main() {
  const { ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME, COMPANY_NAME } = getAdminSeedEnv()
  const email = ADMIN_EMAIL.trim().toLowerCase()

  if (ADMIN_PASSWORD.length < 8) {
    throw new Error("ADMIN_PASSWORD must be at least 8 characters.")
  }

  const passwordHash = await hashPassword(ADMIN_PASSWORD)
  const client = await pool.connect()

  try {
    await client.query("BEGIN")

    const existing = await client.query('SELECT id FROM "user" WHERE email = $1', [email])
    if (existing.rowCount) {
      throw new Error(`A user with email ${email} already exists.`)
    }

    const company = await client.query<{ id: string }>(
      "INSERT INTO companies (name) VALUES ($1) RETURNING id",
      [COMPANY_NAME]
    )
    const userId = randomUUID()

    await client.query(
      'INSERT INTO "user" (id, name, email, company_id) VALUES ($1, $2, $3, $4)',
      [userId, ADMIN_NAME, email, company.rows[0].id]
    )
    await client.query(
      'INSERT INTO account (id, "accountId", "providerId", "userId", password) VALUES ($1, $2, $3, $4, $5)',
      [randomUUID(), userId, "credential", userId, passwordHash]
    )

    await client.query("COMMIT")
    console.log(`Created admin ${email} for company "${COMPANY_NAME}".`)
  } catch (error) {
    await client.query("ROLLBACK")
    throw error
  } finally {
    client.release()
    await pool.end()
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : "Admin creation failed.")
  process.exitCode = 1
})
