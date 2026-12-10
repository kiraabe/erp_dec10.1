import { Boxes } from "lucide-react"

import { ComingSoon } from "@/components/layout/coming-soon"
import { requirePermission } from "@/lib/dal"

export default async function MaterialsPage() {
  await requirePermission("materials.view")
  return <ComingSoon title="Materials" icon={Boxes} />
}
