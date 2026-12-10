
"use client"

import * as React from "react"

import { navigation } from "@/components/config/navigation"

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

const data = {
  user: {
    name: "Admin User",
    email: "admin@example.com",
    avatar: "",
  },

  teams: [
    {
      name: "EKD ERP",
      logo: <BoxesIcon className="size-4" />,
      plan: "Business",
    },
  ],
}

export function AppSidebar({
  ...props
}: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar variant="inset" {...props} collapsible="icon">
      <SidebarHeader>
        <TeamSwitcher teams={data.teams} />
      </SidebarHeader>

      <SidebarContent>
        <ScrollArea className="h-full">
          <NavMain groups={navigation} />
        </ScrollArea>
      </SidebarContent>

      <SidebarFooter>
        <NavUser user={data.user} />
      </SidebarFooter>

      <SidebarRail className="hover:bg-transparent hover:after:bg-transparent" />
    </Sidebar>
  )
}
