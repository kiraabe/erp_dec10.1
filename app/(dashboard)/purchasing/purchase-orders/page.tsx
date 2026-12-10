import { ClipboardList } from "lucide-react"

import { ComingSoon } from "@/components/layout/coming-soon"
import { requirePermission } from "@/lib/dal"

export default async function PurchaseOrdersPage() {
  await requirePermission("purchase_orders.view")
  return <ComingSoon title="Purchase Orders" icon={ClipboardList} />
}
