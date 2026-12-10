import { Package } from "lucide-react"

import { ModulePlaceholder } from "@/components/layout/module-placeholder"
import { requirePermission } from "@/lib/dal"

export default async function ProductsPage() {
  await requirePermission("products.view")
  return (
    <ModulePlaceholder
      title="Products"
      description="Manage your product catalog."
      icon={Package}
      actionLabel="Add product"
    />
  )
}
