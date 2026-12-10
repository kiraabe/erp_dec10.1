import { FileText } from "lucide-react"

import { ModulePlaceholder } from "@/components/layout/module-placeholder"
import { requirePermission } from "@/lib/dal"

export default async function InvoicesPage() {
  await requirePermission("invoices.view")
  return (
    <ModulePlaceholder
      title="Invoices"
      description="Create and track invoices."
      icon={FileText}
      actionLabel="New invoice"
    />
  )
}
