import { Warehouse } from "lucide-react"

import { ModulePlaceholder } from "@/components/layout/module-placeholder"

export default function StockPage() {
  return (
    <ModulePlaceholder
      title="Stock"
      description="Track stock levels across warehouses."
      icon={Warehouse}
      actionLabel="Adjust stock"
    />
  )
}
