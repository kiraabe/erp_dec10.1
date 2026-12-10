import { FileText } from "lucide-react"

import { ModulePlaceholder } from "@/components/layout/module-placeholder"

export default function InvoicesPage() {
  return (
    <ModulePlaceholder
      title="Invoices"
      description="Create and track invoices."
      icon={FileText}
      actionLabel="New invoice"
    />
  )
}
