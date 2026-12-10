"use client"

import * as React from "react"

import { navigation } from "@/components/config/navigation"
import { hasPermission } from "@/lib/permissions"

import { NavMain } from "@/components/admin-layouts/nav-main"
import { NavUser } from "@/components/admin-layouts/nav-user"
import { TeamSwitcher } from "@/components/admin-layouts/team-switcher"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar"

import { ScrollArea } from "@/components/ui/scroll-area"

import { BoxesIcon } from "lucide-react"

export function AppSidebar({
  user,
  companyName,
  roleName,
  permissions,
  ...props
}: React.ComponentProps<typeof Sidebar> & {
  user: { name: string; email: string; avatar: string }
  companyName: string
  roleName: string
  permissions: string[]
}) {
  const teams = [
    {
      name: companyName,
      logo: <BoxesIcon className="size-4" />,
      plan: roleName,
    },
  ]

  const visibleNavigation = navigation
    .map((group) => ({
      ...group,
      items: group.items.filter(
        (item) => item.permission === null || hasPermission(permissions, item.permission)
      ),
    }))
    .filter((group) => group.items.length > 0)

  return (
    <Sidebar variant="inset" {...props} collapsible="icon">
      <SidebarHeader>
        <TeamSwitcher teams={teams} />
      </SidebarHeader>

      <SidebarContent>
        <ScrollArea className="h-full">
          <NavMain groups={visibleNavigation} />
        </ScrollArea>
      </SidebarContent>

      <SidebarFooter>
        <NavUser user={user} showSettings={hasPermission(permissions, "settings.manage")} />
      </SidebarFooter>

      <SidebarRail className="hover:bg-transparent hover:after:bg-transparent" />
    </Sidebar>
  )
}
