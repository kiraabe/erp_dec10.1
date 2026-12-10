import {
  SidebarInset,
  SidebarProvider,
} from "@/components/ui/sidebar"

import { AppSidebar } from "@/components/admin-layouts/app-sidebar"
import { AppHeader } from "@/components/admin-layouts/app-header"
import { getCurrentUser } from "@/lib/dal"

export default async function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const user = await getCurrentUser()

  return (
    <SidebarProvider className="h-svh overflow-hidden">
      <AppSidebar
        user={{
          name: user.name,
          email: user.email,
          avatar: user.image,
        }}
        companyName={user.companyName}
        permissions={user.permissions}
        enabledModules={user.enabledModules}
        departmentModuleKey={user.departmentModuleKey}
      />

      <SidebarInset className="overflow-hidden">
        <AppHeader />

        <main className="min-h-0 flex-1 overflow-y-auto p-4">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
