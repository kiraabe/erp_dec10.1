export function hasPermission(permissions: readonly string[], key: string) {
  return permissions.includes("*") || permissions.includes(key)
}
