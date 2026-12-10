import { CalendarCheck } from "lucide-react"

import { ComingSoon } from "@/components/layout/coming-soon"
import { requirePermission } from "@/lib/dal"

export default async function AttendancePage() {
  await requirePermission("attendance.view")
  return <ComingSoon title="Attendance" icon={CalendarCheck} />
}
