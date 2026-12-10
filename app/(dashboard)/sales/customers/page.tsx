import { UserRound } from "lucide-react"

import { ModulePlaceholder } from "@/components/layout/module-placeholder"
import { requirePermission } from "@/lib/dal"

export default async function CustomersPage() {
  await requirePermission("customers.view")
  return (
    <ModulePlaceholder
      title="Customers"
      description="Manage your customers."
      icon={UserRound}
      actionLabel="Add customer"
    />
  )
}
