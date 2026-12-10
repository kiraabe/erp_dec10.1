import { Ship } from "lucide-react"

import { ComingSoon } from "@/components/layout/coming-soon"
import { requirePermission } from "@/lib/dal"

export default async function ShipmentsPage() {
  await requirePermission("shipments.view")
  return <ComingSoon title="Shipments" icon={Ship} />
}
