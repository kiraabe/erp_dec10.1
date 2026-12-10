import { ResetPassword } from "@/components/auth/reset-password"

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>
}) {
  const { token } = await searchParams
  return <ResetPassword token={token} />
}
