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
    labelKey: "sections.COMMAND",
    items: [
      { label: "Overview", labelKey: "nav.overview", to: "/overview", icon: LayoutGrid },
      {
        label: "Analytics",
        labelKey: "nav.analytics",
        to: "/analytics",
        icon: BarChart3,
        permission: "canViewAnalytics",
      },
    ],
  },
  {
    label: "COMMERCE",
    labelKey: "sections.COMMERCE",
    items: [
      { label: "Order Queue", labelKey: "nav.orders", to: "/orders", icon: ShoppingBag },
      { label: "Catalog", labelKey: "nav.catalog", to: "/catalog", icon: Package },
      { label: "Customers", labelKey: "nav.customers", to: "/customers", icon: Users },
      { label: "Support Inbox", labelKey: "nav.support", to: "/support", icon: MessageSquare },
    ],
  },
  {
    label: "PLATFORM",
    labelKey: "sections.PLATFORM",
    items: [
      {
        label: "Staff & Roles",
        labelKey: "nav.staff",
        to: "/staff",
        icon: ShieldCheck,
        permission: "canManageRoles",
      },
      {
        label: "Audit Logs",
        labelKey: "nav.audit",
        to: "/audit",
        icon: History,
        permission: "canViewAuditLogs",
      },
      { label: "Settings", labelKey: "nav.settings", to: "/settings", icon: Settings },
    ],
  },
];

export const ALL_NAV_ITEMS = NAV_SECTIONS.flatMap((section) =>
  section.items.map((item) => ({
    ...item,
    section: section.label,
    sectionKey: section.labelKey,
  }))
);
