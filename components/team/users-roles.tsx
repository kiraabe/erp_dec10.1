"use client"

import { useState, useTransition } from "react"
import { Copy, Plus, RefreshCw, Shield, UserPlus } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { createDepartment, createInvitation, deleteDepartment, renameDepartment, setCompanyModule, setMemberActive, updateMember } from "@/app/(dashboard)/team/actions"

type Role = { id: number; name: string; permissions: string[] }
type Department = { id: number; name: string; member_count: number }
type Member = {
  id: number
  name: string
  email: string
  is_active: boolean
  created_at: string
  role_id: number
  department_id: number | null
  role_name: string
  department_name: string | null
}
type Invitation = { id: number; email: string; expires_at: string; accepted_at: string | null }
type Module = { key: string; name: string; enabled: boolean }

export type UsersRolesData = {
  currentUserId: string
  isOwner: boolean
  moduleSettingsAvailable: boolean
  members: Member[]
  roles: Role[]
  departments: Department[]
  invitations: Invitation[]
  modules: Module[]
}

export function UsersRoles({ data }: { data: UsersRolesData }) {
  const [pending, startTransition] = useTransition()
  const [message, setMessage] = useState("")
  const [inviteEmail, setInviteEmail] = useState("")
  const [inviteRole, setInviteRole] = useState("")
  const [inviteDepartment, setInviteDepartment] = useState("")
  const [inviteLink, setInviteLink] = useState("")
  const [departmentName, setDepartmentName] = useState("")
  const [renaming, setRenaming] = useState<number | null>(null)
  const [renameValue, setRenameValue] = useState("")
  const [memberDrafts, setMemberDrafts] = useState<Record<number, { roleId: string; departmentId: string }>>({})
  const availableRoles = data.roles.filter((role) => data.isOwner || role.name !== "Owner")

  function run(action: () => Promise<{ error?: string; success?: boolean }>) {
    setMessage("")
    startTransition(async () => {
      const result = await action()
      setMessage(result.error ?? "Changes saved.")
    })
  }

  async function copyLink() {
    await navigator.clipboard.writeText(inviteLink)
    setMessage("Invitation link copied.")
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Users &amp; Roles</h1>
          <p className="mt-1 text-sm text-muted-foreground">Manage company access, departments, and invitations.</p>
        </div>
        <div className="rounded-lg border bg-card px-3 py-2 text-sm text-muted-foreground">
          {data.members.length} users · {data.invitations.filter((invite) => !invite.accepted_at).length} pending invites
        </div>
      </div>

      {message && <p role="status" className="rounded-lg border bg-muted/40 px-3 py-2 text-sm">{message}</p>}
      {!data.moduleSettingsAvailable && <p role="status" className="rounded-lg border border-amber-500/30 bg-amber-500/5 px-3 py-2 text-sm text-amber-800 dark:text-amber-300">Migration 0006 is pending. Invitation links and company module settings will be available after it is applied.</p>}

      <section className="rounded-xl border bg-card p-4 sm:p-5">
        <div className="mb-4 flex items-center gap-2">
          <UserPlus className="size-4 text-muted-foreground" />
          <div>
            <h2 className="font-semibold">Invite a user</h2>
            <p className="text-xs text-muted-foreground">Create a one-time link. It expires in 7 days; no email is sent.</p>
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1.5">
            <Label htmlFor="invite-email">Email</Label>
            <Input id="invite-email" type="email" value={inviteEmail} onChange={(event) => setInviteEmail(event.target.value)} placeholder="name@company.com" />
          </div>
          <div className="space-y-1.5">
            <Label>Role</Label>
            <Select value={inviteRole} onValueChange={(value) => setInviteRole(value ?? "")}>
              <SelectTrigger className="w-full"><SelectValue placeholder="Choose a role" /></SelectTrigger>
              <SelectContent>{availableRoles.map((role) => <SelectItem key={role.id} value={String(role.id)}>{role.name}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Department</Label>
            <Select value={inviteDepartment || "none"} onValueChange={(value) => setInviteDepartment(value === "none" ? "" : value ?? "")}>
              <SelectTrigger className="w-full"><SelectValue placeholder="No department" /></SelectTrigger>
              <SelectContent><SelectItem value="none">No department</SelectItem>{data.departments.map((department) => <SelectItem key={department.id} value={String(department.id)}>{department.name}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="flex items-end">
            <Button disabled={!data.moduleSettingsAvailable || pending || !inviteEmail || !inviteRole} className="w-full gap-2" onClick={() => run(async () => {
              const result = await createInvitation({ email: inviteEmail, roleId: inviteRole, departmentId: inviteDepartment })
              if (result.link) setInviteLink(result.link)
              return result
            })}>
              <Plus className="size-4" /> Create invite link
            </Button>
          </div>
        </div>
        {inviteLink && <div className="mt-4 flex flex-col gap-2 rounded-lg bg-muted/50 p-3 sm:flex-row sm:items-center">
          <Input readOnly value={inviteLink} aria-label="One-time invitation link" />
          <Button variant="outline" className="gap-2" onClick={copyLink}><Copy className="size-4" /> Copy link</Button>
        </div>}
      </section>

      <section className="overflow-hidden rounded-xl border bg-card">
        <div className="border-b px-4 py-4 sm:px-5">
          <h2 className="font-semibold">Users</h2>
          <p className="text-xs text-muted-foreground">Role and department updates apply to this company only.</p>
        </div>
        <div className="divide-y">
          {data.members.map((member) => {
            const draft = memberDrafts[member.id] ?? { roleId: String(member.role_id), departmentId: member.department_id ? String(member.department_id) : "" }
            const self = String(member.id) === data.currentUserId
            const memberRoles = data.roles.filter((role) => data.isOwner || role.name !== "Owner" || role.id === member.role_id)
            const roleDisabled = self || pending || (!data.isOwner && member.role_name === "Owner")
            return <div key={member.id} className="grid gap-3 px-4 py-4 sm:grid-cols-[minmax(170px,1fr)_170px_180px_auto] sm:items-center sm:px-5">
              <div className="min-w-0">
                <div className="flex items-center gap-2 font-medium">
                  <span className="truncate">{member.name}</span>
                  {self && <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] text-muted-foreground">You</span>}
                </div>
                <div className="truncate text-xs text-muted-foreground">{member.email}</div>
                <div className="mt-1 text-xs text-muted-foreground">{member.is_active ? "Active" : "Deactivated"}</div>
              </div>
              <Select value={draft.roleId} disabled={roleDisabled} onValueChange={(value) => setMemberDrafts((current) => ({ ...current, [member.id]: { ...draft, roleId: value ?? "" } }))}>
                <SelectTrigger className="w-full" aria-label={`Role for ${member.name}`}><SelectValue /></SelectTrigger>
                <SelectContent>{memberRoles.map((role) => <SelectItem key={role.id} value={String(role.id)}>{role.name}</SelectItem>)}</SelectContent>
              </Select>
              <Select value={draft.departmentId || "none"} disabled={pending} onValueChange={(value) => setMemberDrafts((current) => ({ ...current, [member.id]: { ...draft, departmentId: value === "none" ? "" : value ?? "" } }))}>
                <SelectTrigger className="w-full" aria-label={`Department for ${member.name}`}><SelectValue placeholder="No department" /></SelectTrigger>
                <SelectContent><SelectItem value="none">No department</SelectItem>{data.departments.map((department) => <SelectItem key={department.id} value={String(department.id)}>{department.name}</SelectItem>)}</SelectContent>
              </Select>
              <div className="flex flex-wrap items-center gap-2">
                <Button size="sm" variant="outline" disabled={pending || (self && draft.roleId !== String(member.role_id)) || (draft.roleId === String(member.role_id) && draft.departmentId === (member.department_id ? String(member.department_id) : ""))} onClick={() => run(() => updateMember({ id: member.id, roleId: draft.roleId, departmentId: draft.departmentId }))}>Save</Button>
                <Button size="sm" variant={member.is_active ? "outline" : "default"} disabled={self || pending} onClick={() => run(() => setMemberActive(member.id, !member.is_active))}>
                  {member.is_active ? "Deactivate" : <><RefreshCw className="mr-1 size-3" /> Reactivate</>}
                </Button>
              </div>
            </div>
          })}
          {data.members.length === 0 && <p className="px-5 py-10 text-center text-sm text-muted-foreground">No users yet.</p>}
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="rounded-xl border bg-card p-4 sm:p-5">
          <div className="mb-4 flex items-center gap-2"><Shield className="size-4 text-muted-foreground" /><div><h2 className="font-semibold">Departments</h2><p className="text-xs text-muted-foreground">Delete is available only when no users or invitations use the department.</p></div></div>
          <form className="mb-4 flex gap-2" onSubmit={(event) => { event.preventDefault(); run(async () => { const result = await createDepartment(departmentName); if (!result.error) setDepartmentName(""); return result }) }}>
            <Input value={departmentName} onChange={(event) => setDepartmentName(event.target.value)} placeholder="New department" aria-label="New department name" />
            <Button type="submit" disabled={pending || !departmentName.trim()}>Add</Button>
          </form>
          <div className="divide-y">
            {data.departments.map((department) => <div key={department.id} className="flex flex-wrap items-center gap-2 py-2.5">
              {renaming === department.id ? <>
                <Input className="min-w-40 flex-1" value={renameValue} onChange={(event) => setRenameValue(event.target.value)} aria-label={`Rename ${department.name}`} />
                <Button size="sm" disabled={pending} onClick={() => run(async () => { const result = await renameDepartment(department.id, renameValue); if (!result.error) setRenaming(null); return result })}>Save</Button>
                <Button size="sm" variant="ghost" onClick={() => setRenaming(null)}>Cancel</Button>
              </> : <>
                <span className="min-w-0 flex-1 truncate text-sm font-medium">{department.name}</span>
                <span className="text-xs text-muted-foreground">{department.member_count} users</span>
                <Button size="sm" variant="outline" onClick={() => { setRenaming(department.id); setRenameValue(department.name) }}>Rename</Button>
                <Button size="sm" variant="ghost" disabled={pending} onClick={() => run(() => deleteDepartment(department.id))}>Delete</Button>
              </>}
            </div>)}
          </div>
        </section>

        {data.isOwner && <section className="rounded-xl border bg-card p-4 sm:p-5">
          <h2 className="font-semibold">Company modules</h2>
          <p className="mb-3 text-xs text-muted-foreground">Disabled modules disappear from navigation and are blocked on their routes.</p>
          <div className="divide-y">
            {data.modules.map((module) => <div key={module.key} className="flex items-center justify-between gap-4 py-3">
              <Label htmlFor={`module-${module.key}`} className="font-medium">{module.name}</Label>
              <Switch id={`module-${module.key}`} checked={module.enabled} disabled={!data.moduleSettingsAvailable || pending} onCheckedChange={(checked) => run(() => setCompanyModule(module.key, checked))} />
            </div>)}
          </div>
        </section>}
      </div>

      <section className="rounded-xl border bg-card p-4 sm:p-5">
        <h2 className="font-semibold">Invitations</h2>
        <p className="mb-3 text-xs text-muted-foreground">Only token hashes are stored. Links are shown once when created.</p>
        <div className="divide-y">
          {data.invitations.map((invite) => <div key={invite.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
            <span className="font-medium">{invite.email}</span>
            <span className="text-xs text-muted-foreground">{invite.accepted_at ? "Accepted" : `Expires ${new Date(invite.expires_at).toLocaleDateString()}`}</span>
          </div>)}
          {data.invitations.length === 0 && <p className="py-6 text-center text-sm text-muted-foreground">No current invitations.</p>}
        </div>
      </section>
    </div>
  )
}
