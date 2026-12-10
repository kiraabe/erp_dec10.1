import { redirect } from "next/navigation"

import { SetupOwner } from "@/components/auth/setup-owner"
import { pool } from "@/lib/db"

export default async function Page() {
  const result = await pool.query('SELECT 1 FROM "user" WHERE role = $1 LIMIT 1', ["admin"])
  if (result.rowCount) {
    redirect("/auth/login/")
  }
  return <SetupOwner />
}
