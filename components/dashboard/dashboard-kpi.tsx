import {
  CircleDollarSignIcon,
  FileTextIcon,
  PackageIcon,
  TriangleAlertIcon,
} from "lucide-react"

import { KpiCard, type KpiCardProps } from "@/components/dashboard/kpi-card"

// SAMPLE DATA - placeholder values to preview the design.
// Replace with real values from your API.
const kpis: KpiCardProps[] = [
  { title: "Sales This Month", value: "$0", change: "+0%", description: "vs. previous period", icon: CircleDollarSignIcon, tone: "green" },
  { title: "Open Invoices", value: "0", change: "+0%", description: "vs. previous period", icon: FileTextIcon, tone: "blue" },
  { title: "Stock Value", value: "$0", change: "+0%", description: "vs. previous period", icon: PackageIcon, tone: "violet" },
  { title: "Low-Stock Items", value: "0", change: "0", description: "need reordering", icon: TriangleAlertIcon, tone: "amber" },
]

export function DashboardKpi() {
  return (
    <div className="grid grid-cols-12 gap-4">
      {kpis.map((kpi) => (
        <KpiCard
          key={kpi.title}
          {...kpi}
          className="col-span-12 sm:col-span-6 xl:col-span-3"
        />
      ))}
    </div>
  )
}
