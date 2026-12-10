import { Receipt } from "lucide-react"

import { ComingSoon } from "@/components/layout/coming-soon"
import { requirePermission } from "@/lib/dal"

export default async function ExpensesPage() {
  await requirePermission("expenses.view")
  return <ComingSoon title="Expenses" icon={Receipt} />
}
