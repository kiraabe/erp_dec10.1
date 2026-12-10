import { requirePermission } from "@/lib/dal"

export default async function TeamLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  await requirePermission("users.manage")
  return children
}
