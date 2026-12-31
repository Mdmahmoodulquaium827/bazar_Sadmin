export const ORDER_STATUS_FILTERS = [
  { key: "all", label: "All" },
  { key: "confirmed", label: "Confirmed" },
  { key: "shipping", label: "Processing" },
  { key: "delivered", label: "Fulfilled" },
  { key: "cancelled", label: "Cancelled" },
];

export const ORDER_STATUS_META = {
  confirmed: {
    label: "Confirmed",
    className: "bg-amber-50 text-amber-700 border border-amber-200/70",
  },
  shipping: {
    label: "Processing",
    className: "bg-[#FFF3EF] text-[#D94118] border border-[#FCD2C4]",
  },
  delivered: {
    label: "Fulfilled",
    className: "bg-emerald-50 text-emerald-700 border border-emerald-200/70",
  },
  cancelled: {
    label: "Cancelled",
    className: "bg-rose-50 text-rose-700 border border-rose-200/70",
  },
};

export const PAYMENT_STATUS_META = {
  card: {
    label: "Card Paid",
    className: "bg-emerald-50 text-emerald-700 border border-emerald-200/70",
  },
  cod: {
    label: "COD Pending",
    className: "bg-[#FFF3EF] text-[#D94118] border border-[#FCD2C4]",
  },
};

export const MESSAGE_STATUS_META = {
  new: {
    label: "New",
    className: "bg-[#FFF3EF] text-[#D94118] border border-[#FCD2C4]",
  },
  replied: {
    label: "Replied",
    className: "bg-emerald-50 text-emerald-700 border border-emerald-200/70",
  },
};

export const ROLE_META = {
  super_admin: {
    label: "Super Admin",
    className: "bg-[#F04E23] text-white",
    level: 5,
  },
  sub_admin: {
    label: "Sub Admin",
    className: "bg-neutral-950 text-white",
    level: 4,
  },
  admin: {
    label: "Sub Admin",
    className: "bg-neutral-950 text-white",
    level: 4,
  },
  manager: {
    label: "Manager",
    className: "bg-emerald-50 text-emerald-800 border border-emerald-200/80",
    level: 3,
  },
  staff: {
    label: "Staff",
    className: "bg-[#FFF3EF] text-[#D94118] border border-[#FCD2C4]",
    level: 2,
  },
  employee: {
    label: "Employee",
    className: "bg-amber-50 text-amber-800 border border-amber-200/80",
    level: 1,
  },
  customer: {
    label: "Customer",
    className: "bg-neutral-100 text-neutral-600 border border-neutral-200/80",
    level: 0,
  },
};

export const ROLE_OPTIONS = [
  {
    value: "sub_admin",
    label: "Sub Admin",
    description: "Manage Manager/Staff/Employee, add products & view analytics",
  },
  {
    value: "manager",
    label: "Manager",
    description: "Manage orders, support inbox & view Staff/Employee/Customer",
  },
  {
    value: "staff",
    label: "Staff",
    description: "Process orders & support; sees only Employee & Customer",
  },
  {
    value: "employee",
    label: "Employee",
    description: "Basic operations; sees only Customer profiles",
  },
];

export const PRODUCT_CATEGORIES = [
  "beauty",
  "fragrances",
  "furniture",
  "groceries",
  "home-decoration",
  "kitchen-accessories",
  "laptops",
  "mens-shirts",
  "mens-shoes",
  "mens-watches",
  "mobile-accessories",
  "smartphones",
  "sports-accessories",
  "sunglasses",
  "tablets",
  "tops",
  "womens-bags",
  "womens-dresses",
  "womens-shoes",
  "womens-watches",
];
