import { UsersRoles } from "@/components/team/users-roles"
import { getUsersRolesData } from "@/lib/team"

export default async function TeamPage() {
  const data = await getUsersRolesData()
  return <UsersRoles data={data} />
}
