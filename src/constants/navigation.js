import {
  LayoutGrid,
  ShoppingBag,
  Package,
  Users,
  MessageSquare,
  BarChart3,
  ShieldCheck,
  History,
  Settings,
} from "lucide-react";

export const NAV_SECTIONS = [
  {
    label: "COMMAND",
    items: [
      { label: "Overview", to: "/overview", icon: LayoutGrid },
      { label: "Analytics", to: "/analytics", icon: BarChart3 },
    ],
  },
  {
    label: "COMMERCE",
    items: [
      { label: "Order Queue", to: "/orders", icon: ShoppingBag },
      { label: "Catalog", to: "/catalog", icon: Package },
      { label: "Customers", to: "/customers", icon: Users },
      { label: "Support Inbox", to: "/support", icon: MessageSquare },
    ],
  },
  {
    label: "PLATFORM",
    items: [
      { label: "Staff & Roles", to: "/staff", icon: ShieldCheck },
      { label: "Audit Logs", to: "/audit", icon: History },
      { label: "Settings", to: "/settings", icon: Settings },
    ],
  },
];

export const ALL_NAV_ITEMS = NAV_SECTIONS.flatMap((section) =>
  section.items.map((item) => ({ ...item, section: section.label }))
);
