import {
  CalendarDays,
  FileText,
  LayoutDashboard,
  Package,
  Settings,
  UserRound,
  Users,
  Warehouse,
} from "lucide-react"

// Single source of truth for the sidebar.
// Add a module = add an entry here + create its page under app/(dashboard)/.
// `permission` null means any user with a role may see the item.
export const navigation = [
  {
    label: "Overview",
    items: [
      { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard, permission: null },
    ],
  },
  {
    label: "Inventory",
    items: [
      { title: "Products", url: "/inventory/products", icon: Package, permission: "products.view" },
      { title: "Stock", url: "/inventory/stock", icon: Warehouse, permission: "stock.view" },
    ],
  },
  {
    label: "Sales",
    items: [
      { title: "Customers", url: "/sales/customers", icon: UserRound, permission: "customers.view" },
      { title: "Invoices", url: "/sales/invoices", icon: FileText, permission: "invoices.view" },
    ],
  },
  {
    label: "Workspace",
    items: [
      { title: "Calendar", url: "/calendar", icon: CalendarDays, permission: null },
      { title: "Users & Roles", url: "/team", icon: Users, permission: "users.manage" },
    ],
  },
  {
    label: "Settings",
    items: [
      { title: "Settings", url: "/settings", icon: Settings, permission: "settings.manage" },
    ],
  },
] as const
