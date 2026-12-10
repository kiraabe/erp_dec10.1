import { companyModules, type CompanyModule } from "@/lib/modules"

export type CompanyHostRecord = { id: number; name: string }

export type DepartmentHostResolution =
  | { status: "root" }
  | { status: "invalid" }
  | { status: "department"; companyId: number; moduleKey: CompanyModule }

export function companySlug(name: string) {
  return name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
}

export function departmentHostLabel(companyName: string, moduleKey: CompanyModule) {
  return `${companySlug(companyName)}-${moduleKey}`
}

export function resolveDepartmentHost(
  host: string | null,
  rootDomain: string,
  companies: CompanyHostRecord[]
): DepartmentHostResolution {
  const hostname = host?.toLowerCase().replace(/:\d+$/, "")
  const domain = rootDomain.toLowerCase().replace(/^\.|:\d+$/g, "")
  if (!hostname || !domain) return { status: "invalid" }
  if (hostname === domain || hostname === `www.${domain}`) return { status: "root" }
  if (!hostname.endsWith(`.${domain}`)) return { status: "invalid" }

  const label = hostname.slice(0, -(domain.length + 1))
  if (!label || label.includes(".")) return { status: "invalid" }

  const matches = companies.flatMap((company) =>
    companyModules
      .filter(({ key }) => departmentHostLabel(company.name, key) === label)
      .map(({ key }) => ({ status: "department" as const, companyId: company.id, moduleKey: key }))
  )

  return matches.length === 1 ? matches[0] : { status: "invalid" }
}
