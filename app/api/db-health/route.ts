import { pool } from "@/lib/db"

export const dynamic = "force-dynamic"

export async function GET() {
  try {
    const result = await pool.query("SELECT 1 AS ok")
    return Response.json({ database: "connected", ok: result.rows[0].ok === 1 })
  } catch (error) {
    console.error("db-health query failed", error instanceof Error ? error.name : "unknown")
    return Response.json({ database: "error" }, { status: 500 })
  }
}
