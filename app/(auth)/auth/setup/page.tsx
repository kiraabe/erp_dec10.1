import { redirect } from "next/navigation"

import { SetupOwner } from "@/components/auth/setup-owner"
import { pool } from "@/lib/db"

export default async function Page() {
  const result = await pool.query(
    `SELECT 1 FROM "user" u
     JOIN roles r ON r.id = u.role_id AND r.company_id = u.company_id
     WHERE r.name = 'Owner'
     LIMIT 1`
  )
  if (result.rowCount) {
    redirect("/auth/login/")
  }
  return <SetupOwner />
}
