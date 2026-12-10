import { Wallet } from "lucide-react"

import { ComingSoon } from "@/components/layout/coming-soon"
import { requirePermission } from "@/lib/dal"

export default async function PaymentsPage() {
  await requirePermission("payments.view")
  return <ComingSoon title="Payments" icon={Wallet} />
}
