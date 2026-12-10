import { Factory } from "lucide-react"

import { ComingSoon } from "@/components/layout/coming-soon"
import { requirePermission } from "@/lib/dal"

export default async function WorkOrdersPage() {
  await requirePermission("work_orders.view")
  return <ComingSoon title="Work Orders" icon={Factory} />
}
