import dynamic from "next/dynamic"
import { redirect } from "next/navigation"

import { getCurrentUser } from "@/lib/dal"
import { moduleHomePaths } from "@/lib/modules"

import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import { DashboardKpi } from "@/components/dashboard/dashboard-kpi"

// -----------------------------------------------------------------------------
// Loading component
// -----------------------------------------------------------------------------

function DashboardCardLoader({
  className = "min-h-[280px]",
}: {
  className?: string
}) {
  return (
    <div
      className={`flex items-center justify-center rounded-xl border bg-muted ${className}`}
    >
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <span className="size-4 animate-spin rounded-full border-2 border-muted-foreground/30 border-t-foreground" />
        Loading...
      </div>
    </div>
  )
}

// -----------------------------------------------------------------------------
// Lazy loaded components
// -----------------------------------------------------------------------------

const SalesOverviewCard = dynamic(
  () =>
    import("@/components/dashboard/sales-overview-card").then(
      (module) => module.SalesOverviewCard
    ),
  {
    loading: () => <DashboardCardLoader />,
  }
)

const TopRegionsCard = dynamic(
  () =>
    import("@/components/dashboard/top-regions-card").then(
      (module) => module.TopRegionsCard
    ),
  {
    loading: () => <DashboardCardLoader />,
  }
)

const UpcomingTasksCard = dynamic(
  () =>
    import("@/components/dashboard/upcoming-tasks-card").then(
      (module) => module.UpcomingTasksCard
    ),
  {
    loading: () => <DashboardCardLoader />,
  }
)

// -----------------------------------------------------------------------------
// Page
// -----------------------------------------------------------------------------

export default async function DashboardPage() {
  const user = await getCurrentUser()
  if (user.departmentModuleKey) redirect(moduleHomePaths[user.departmentModuleKey])

  return (
    <div className="flex flex-1 flex-col gap-4">
      <DashboardHeader />

      <DashboardKpi />

      <div className="grid grid-cols-12 gap-4">
        <div className="col-span-12 xl:col-span-8">
          <SalesOverviewCard />
        </div>

        <div className="col-span-12 xl:col-span-4">
          <TopRegionsCard />
        </div>

        <div className="col-span-12">
          <UpcomingTasksCard />
        </div>
      </div>
    </div>
  )
}
