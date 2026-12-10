import { Truck } from "lucide-react"

import { ComingSoon } from "@/components/layout/coming-soon"
import { requirePermission } from "@/lib/dal"

export default async function DeliveriesPage() {
  await requirePermission("deliveries.view")
  return <ComingSoon title="Deliveries" icon={Truck} />
}
