export function formatCurrency(value) {
  const num = Number(value || 0);
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(num);
}

export function formatShortDate(iso) {
  if (!iso) return "—";
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

export function formatDateOnly(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function getInitials(name = "", email = "") {
  const source = name?.trim() || email?.split("@")[0] || "BZ";
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function exportOrdersToCsv(orders = []) {
  const headers = [
    "Order Code",
    "Customer",
    "Email",
    "Phone",
    "Items",
    "Total",
    "Payment",
    "Status",
    "City",
    "Created At",
  ];

  const rows = orders.map((order) => [
    order.orderCode || "",
    order.shipping?.fullName || order.userId?.name || "",
    order.userId?.email || "",
    order.shipping?.phone || order.userId?.phone || "",
    (order.items || []).map((i) => `${i.quantity}x ${i.title}`).join(" | "),
    Number(order.totalAmount || 0).toFixed(2),
    order.paymentMethod || "",
    order.status || "",
    order.shipping?.city || "",
    order.createdAt || "",
  ]);

  const escape = (val) => `"${String(val).replace(/"/g, '""')}"`;
  const csv = [headers.map(escape).join(","), ...rows.map((r) => r.map(escape).join(","))].join("\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", `bazar-orders-${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
