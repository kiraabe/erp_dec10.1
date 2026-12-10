import {
  SidebarInset,
  SidebarProvider,
} from "@/components/ui/sidebar"

import { AppSidebar } from "@/components/admin-layouts/app-sidebar"
import { AppHeader } from "@/components/admin-layouts/app-header"
import { verifySession } from "@/lib/dal"

export default async function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const session = await verifySession()

  return (
    <SidebarProvider className="h-svh overflow-hidden">
      <AppSidebar
        user={{
          name: session.user.name,
          email: session.user.email,
          avatar: session.user.image ?? "",
        }}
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
