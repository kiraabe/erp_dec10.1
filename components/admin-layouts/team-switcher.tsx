"use client"

import * as React from "react"
import Link from "next/link"
import type { LucideIcon } from "lucide-react"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"

import { BoxesIcon, CheckIcon, ChevronsUpDownIcon } from "lucide-react"

export type DepartmentOption = {
  name: string
  icon: LucideIcon
  href: string
}

export function TeamSwitcher({
  departments,
  activeName,
  companyName,
}: {
  departments: readonly DepartmentOption[]
  activeName: string | undefined
  companyName: string
}) {
  const { isMobile } = useSidebar()

  const active = departments.find((department) => department.name === activeName)
  const ActiveIcon = active?.icon ?? BoxesIcon

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <SidebarMenuButton
                size="lg"
                className="data-open:bg-sidebar-accent data-open:text-sidebar-accent-foreground"
              />
            }
          >
            <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
              <ActiveIcon className="size-4" />
            </div>

            <div className="grid flex-1 text-left text-sm leading-tight">
              <span className="truncate font-medium">
                {active?.name ?? "No departments"}
              </span>
              <span className="truncate text-xs">{companyName}</span>
            </div>

            <ChevronsUpDownIcon className="ml-auto" />
          </DropdownMenuTrigger>

          <DropdownMenuContent
            className="w-56 p-2"
            align="start"
            side={isMobile ? "bottom" : "right"}
            sideOffset={4}
          >
            <DropdownMenuGroup>
              <DropdownMenuLabel className="text-xs text-muted-foreground">
                Departments
              </DropdownMenuLabel>

              {departments.map((department) => {
                const Icon = department.icon
                const isActive = department.name === activeName

                return (
                  <DropdownMenuItem
                    key={department.name}
                    render={<Link href={department.href} />}
                    className="gap-2"
                  >
                    <span className="flex size-4 shrink-0 items-center justify-center text-muted-foreground">
                      <Icon className="size-4" />
                    </span>

                    <span className="flex-1 truncate">{department.name}</span>

                    {isActive && <CheckIcon className="size-4 text-foreground" />}
                  </DropdownMenuItem>
                )
              })}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
