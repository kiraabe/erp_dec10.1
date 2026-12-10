import type { LucideIcon } from "lucide-react"

import { Card, CardContent } from "@/components/ui/card"

export function ComingSoon({ title, icon: Icon }: { title: string; icon: LucideIcon }) {
  return (
    <div className="flex flex-1 flex-col gap-4">
      <h2 className="text-xl font-semibold tracking-tight">{title}</h2>

      <Card className="flex flex-1 items-center justify-center border-dashed">
        <CardContent className="flex flex-col items-center gap-3 py-16 text-center">
          <div className="flex size-12 items-center justify-center rounded-xl border bg-muted text-muted-foreground">
            <Icon className="size-6" />
          </div>
          <p className="text-sm font-medium">Coming soon</p>
        </CardContent>
      </Card>
    </div>
  )
}
