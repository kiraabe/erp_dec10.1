import { Settings } from "@/components/settings/settings"
import { requirePermission } from "@/lib/dal"

export default async function SettingsPage() {
  await requirePermission("settings.manage")
  return <Settings />
}
