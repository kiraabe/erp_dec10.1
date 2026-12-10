import { ChartColumn } from "lucide-react"

import { ComingSoon } from "@/components/layout/coming-soon"
import { requirePermission } from "@/lib/dal"

export default async function ReportsPage() {
  await requirePermission("reports.view")
  return <ComingSoon title="Reports" icon={ChartColumn} />
}
