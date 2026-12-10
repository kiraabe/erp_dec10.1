import { UserRound } from "lucide-react"

import { ModulePlaceholder } from "@/components/layout/module-placeholder"

export default function CustomersPage() {
  return (
    <ModulePlaceholder
      title="Customers"
      description="Manage your customers."
      icon={UserRound}
      actionLabel="Add customer"
    />
  )
}
