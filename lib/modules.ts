export const companyModules = [
  { key: "inventory", name: "Inventory" },
  { key: "sales", name: "Sales" },
  { key: "purchasing", name: "Purchasing" },
  { key: "accounting", name: "Accounting" },
  { key: "hr", name: "HR" },
  { key: "logistics", name: "Logistics" },
  { key: "production", name: "Production" },
] as const

export type CompanyModule = (typeof companyModules)[number]["key"]

const permissionModules: Record<string, CompanyModule> = {
  products: "inventory",
  stock: "inventory",
  customers: "sales",
  invoices: "sales",
  suppliers: "purchasing",
  purchase_orders: "purchasing",
  payments: "accounting",
  expenses: "accounting",
  reports: "accounting",
  employees: "hr",
  attendance: "hr",
  leave: "hr",
  deliveries: "logistics",
  shipments: "logistics",
  work_orders: "production",
  materials: "production",
}

export function moduleForPermission(permission: string) {
  return permissionModules[permission.split(".")[0]]
}
