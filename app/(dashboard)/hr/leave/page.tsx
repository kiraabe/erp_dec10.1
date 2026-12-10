import { CalendarOff } from "lucide-react"

import { ComingSoon } from "@/components/layout/coming-soon"
import { requirePermission } from "@/lib/dal"

export default async function LeavePage() {
  await requirePermission("leave.view")
  return <ComingSoon title="Leave" icon={CalendarOff} />
}
