import type { LucideIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

// Colour themes for the gradient icon box + trend badge.
const tones = {
  blue: {
    iconBg: "bg-gradient-to-br from-cyan-500 to-blue-600 dark:from-cyan-400 dark:to-blue-500",
    badge: "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-400",
  },
  violet: {
    iconBg: "bg-gradient-to-br from-violet-500 to-purple-600 dark:from-violet-400 dark:to-purple-500",
    badge: "border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-900 dark:bg-violet-950 dark:text-violet-400",
  },
  green: {
    iconBg: "bg-gradient-to-br from-emerald-500 to-teal-600 dark:from-emerald-400 dark:to-teal-500",
    badge: "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-400",
  },
  amber: {
    iconBg: "bg-gradient-to-br from-amber-500 to-orange-600 dark:from-amber-400 dark:to-orange-500",
    badge: "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-400",
  },
} as const

export type KpiTone = keyof typeof tones

export type KpiCardProps = {
  title: string
  value: string
  change?: string
  description?: string
  icon: LucideIcon
  tone?: KpiTone
  className?: string
}

export function KpiCard({
  title,
  value,
  change,
  description,
  icon: Icon,
  tone = "blue",
  className = "",
}: KpiCardProps) {
  const t = tones[tone]

  return (
    <Card
      className={`relative overflow-hidden bg-card/80 backdrop-blur-sm bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] dark:bg-[radial-gradient(#1f2937_1px,transparent_1px)] [background-size:16px_16px] ${className}`}
    >
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>

        <div className="flex size-10 items-center justify-center rounded-lg border border-border p-0.5 shadow">
          <div className={`flex size-full items-center justify-center rounded-md text-white ${t.iconBg}`}>
            <Icon className="size-5" />
          </div>
        </div>
      </CardHeader>

      <CardContent>
        <div className="text-xl font-semibold tracking-tight">{value}</div>

        {(change || description) && (
          <div className="mt-2 flex items-center gap-1.5 text-xs">
            {change && (
              <Badge variant="outline" className={`rounded-md px-2 py-0.5 text-xs font-medium ${t.badge}`}>
                {change}
              </Badge>
            )}
            {description && <span className="text-muted-foreground">{description}</span>}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
