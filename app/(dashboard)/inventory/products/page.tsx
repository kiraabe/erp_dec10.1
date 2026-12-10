import { Package } from "lucide-react"

import { ModulePlaceholder } from "@/components/layout/module-placeholder"

export default function ProductsPage() {
  return (
    <ModulePlaceholder
      title="Products"
      description="Manage your product catalog."
      icon={Package}
      actionLabel="Add product"
    />
  )
}
