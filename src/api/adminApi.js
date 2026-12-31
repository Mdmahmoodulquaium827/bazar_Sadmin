import axiosClient from "./axiosClient";

export const adminApi = {
  // Health & Bootstrap
  getHealth: () => axiosClient.get("/health"),
  getMe: () => axiosClient.get("/users/me"),
  getBootstrapStatus: () => axiosClient.get("/admin/bootstrap-status"),
  bootstrapAdmin: () => axiosClient.post("/admin/bootstrap"),
  requestAccess: () => axiosClient.post("/admin/access-request"),

  // Overview & Analytics
  getOverview: () => axiosClient.get("/admin/overview"),
  getAnalytics: () => axiosClient.get("/admin/analytics"),

  // Orders
  getOrders: (params) => axiosClient.get("/admin/orders", { params }),
  getOrderById: (id) => axiosClient.get(`/admin/orders/${id}`),
  createOrder: (data) => axiosClient.post("/admin/orders", data),
  updateOrderStatus: (id, status) =>
    axiosClient.patch(`/admin/orders/${id}/status`, { status }),

  // Products / Catalog
  getProducts: (params) => axiosClient.get("/products", { params }),
  createProduct: (data) => axiosClient.post("/products", data),
  updateProduct: (id, data) => axiosClient.patch(`/products/${id}`, data),
  deleteProduct: (id) => axiosClient.delete(`/products/${id}`),

  // Customers & Staff (ABAC isolated server-side)
  getCustomers: (params) => axiosClient.get("/admin/customers", { params }),
  getUserById: (id) => axiosClient.get(`/admin/customers/${id}`),
  getStaff: (params) => axiosClient.get("/admin/staff", { params }),
  getAccessRequests: () => axiosClient.get("/admin/access-requests"),
  approveAccessRequest: (id, role) =>
    axiosClient.post(`/admin/access-requests/${id}/approve`, { role }),
  rejectAccessRequest: (id) =>
    axiosClient.post(`/admin/access-requests/${id}/reject`),
  updateUserRole: (id, role) =>
    axiosClient.patch(`/admin/customers/${id}/role`, { role }),

  // Support / Contact Messages
  getMessages: (params) => axiosClient.get("/admin/messages", { params }),
  updateMessageStatus: (id, status) =>
    axiosClient.patch(`/admin/messages/${id}`, { status }),

  // Audit Logs
  getAuditLogs: (params) => axiosClient.get("/admin/audit", { params }),
};
