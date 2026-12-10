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
export const navigation = [
  {
    label: "Overview",
    items: [
      { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
    ],
  },
  {
    label: "Inventory",
    items: [
      { title: "Products", url: "/inventory/products", icon: Package },
      { title: "Stock", url: "/inventory/stock", icon: Warehouse },
    ],
  },
  {
    label: "Sales",
    items: [
      { title: "Customers", url: "/sales/customers", icon: UserRound },
      { title: "Invoices", url: "/sales/invoices", icon: FileText },
    ],
  },
  {
    label: "Workspace",
    items: [
      { title: "Calendar", url: "/calendar", icon: CalendarDays },
      { title: "Users & Roles", url: "/team", icon: Users },
    ],
  },
  {
    label: "Settings",
    items: [
      { title: "Settings", url: "/settings", icon: Settings },
    ],
  },
] as const
