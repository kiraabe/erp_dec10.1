import { Users } from "lucide-react"

import { ComingSoon } from "@/components/layout/coming-soon"
import { requirePermission } from "@/lib/dal"

export default async function EmployeesPage() {
  await requirePermission("employees.view")
  return <ComingSoon title="Employees" icon={Users} />
}
