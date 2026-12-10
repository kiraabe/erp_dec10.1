import type { LucideIcon } from "lucide-react"
import { PlusIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

type ModulePlaceholderProps = {
  title: string
  description: string
  icon: LucideIcon
  actionLabel?: string
}

// Empty starting screen for a module. Replace with the real list/table view.
export function ModulePlaceholder({
  title,
  description,
  icon: Icon,
  actionLabel,
}: ModulePlaceholderProps) {
  return (
    <div className="flex flex-1 flex-col gap-4">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1">
          <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>

        {actionLabel && (
          <Button size="sm" className="gap-2" disabled>
            <PlusIcon className="size-4" />
            {actionLabel}
          </Button>
        )}
      </div>

      <Card className="flex flex-1 items-center justify-center border-dashed">
        <CardContent className="flex flex-col items-center gap-3 py-16 text-center">
          <div className="flex size-12 items-center justify-center rounded-xl border bg-muted text-muted-foreground">
            <Icon className="size-6" />
          </div>
          <p className="text-sm font-medium">No {title.toLowerCase()} yet</p>
          <p className="max-w-sm text-sm text-muted-foreground">
            This module is not built yet. It will appear here once it is
            connected.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
