import { Warehouse } from "lucide-react"

import { ModulePlaceholder } from "@/components/layout/module-placeholder"
import { requirePermission } from "@/lib/dal"

export default async function StockPage() {
  await requirePermission("stock.view")
  return (
    <ModulePlaceholder
      title="Stock"
      description="Track stock levels across warehouses."
      icon={Warehouse}
      actionLabel="Adjust stock"
    />
  )
}
