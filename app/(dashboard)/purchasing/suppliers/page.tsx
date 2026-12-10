import { Store } from "lucide-react"

import { ComingSoon } from "@/components/layout/coming-soon"
import { requirePermission } from "@/lib/dal"

export default async function SuppliersPage() {
  await requirePermission("suppliers.view")
  return <ComingSoon title="Suppliers" icon={Store} />
}
