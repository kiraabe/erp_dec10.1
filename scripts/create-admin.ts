import { randomUUID } from "node:crypto"
import readline from "node:readline"

import { hashPassword } from "better-auth/crypto"

import { pool } from "@/lib/db"

function createPrompt() {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    terminal: true,
  })
  let muted = false
  const writeToOutput = (rl as unknown as { _writeToOutput: (text: string) => void })
    ._writeToOutput
  ;(rl as unknown as { _writeToOutput: (text: string) => void })._writeToOutput = (text) => {
    if (!muted) writeToOutput.call(rl, text)
  }

  return {
    ask(question: string) {
      muted = false
      return new Promise<string>((resolve) => rl.question(question, (answer) => resolve(answer.trim())))
    },
    askHidden(question: string) {
      muted = true
      return new Promise<string>((resolve) =>
        rl.question(question, (answer) => {
          muted = false
          process.stdout.write("\n")
          resolve(answer)
        })
      )
    },
    close() {
      rl.close()
    },
  }
}

async function main() {
  const prompt = createPrompt()
  let email: string
  let name: string
  let companyName: string
  let password: string
  try {
    email = (await prompt.ask("Admin email: ")).toLowerCase()
    name = await prompt.ask("Admin name: ")
    companyName = await prompt.ask("Company name: ")
    password = await prompt.askHidden("Admin password (min 8 characters): ")
  } finally {
    prompt.close()
  }

  if (!email || !name || !companyName) {
    throw new Error("Email, name, and company name are required.")
  }
  if (password.length < 8) {
    throw new Error("Password must be at least 8 characters.")
  }

  const passwordHash = await hashPassword(password)
  const client = await pool.connect()

  try {
    await client.query("BEGIN")

    const existing = await client.query('SELECT id FROM "user" WHERE email = $1', [email])
    if (existing.rowCount) {
      throw new Error(`A user with email ${email} already exists.`)
    }

    const company = await client.query<{ id: string }>(
      "INSERT INTO companies (name) VALUES ($1) RETURNING id",
      [companyName]
    )
    const userId = randomUUID()

    await client.query(
      'INSERT INTO "user" (id, name, email, company_id) VALUES ($1, $2, $3, $4)',
      [userId, name, email, company.rows[0].id]
    )
    await client.query(
      'INSERT INTO account (id, "accountId", "providerId", "userId", password) VALUES ($1, $2, $3, $4, $5)',
      [randomUUID(), userId, "credential", userId, passwordHash]
    )

    await client.query("COMMIT")
    console.log(`Created admin ${email} for company "${companyName}".`)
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
