import { notFound } from "next/navigation"

import { InvitationAcceptForm } from "@/components/auth/invitation-accept-form"
import { getInvitation } from "@/lib/invitations"

type PageProps = { params: Promise<{ token: string }> }

export default async function InvitationPage({ params }: PageProps) {
  const { token } = await params
  const invitation = await getInvitation(token)
  if (!invitation) notFound()

  return (
    <main className="flex min-h-svh items-center justify-center bg-muted/30 px-4 py-10">
      <div className="w-full max-w-md rounded-xl border bg-card p-6 shadow-sm">
        <p className="text-sm font-medium text-primary">{invitation.company_name}</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">Accept your invitation</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Create an account for <span className="font-medium text-foreground">{invitation.email}</span> as {invitation.role_name}{invitation.department_name ? ` in ${invitation.department_name}` : ""}.
        </p>
        <InvitationAcceptForm token={token} />
      </div>
    </main>
  )
}
