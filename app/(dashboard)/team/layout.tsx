import { getCurrentUser } from "@/lib/dal"
import { hasPermission } from "@/lib/permissions"
import { redirect } from "next/navigation"

export default async function TeamLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const user = await getCurrentUser()
  if (!hasPermission(user.permissions, "users.manage")) redirect("/dashboard")
  return children
}
