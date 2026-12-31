import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "../api/adminApi";

export function useOverviewQuery(autoRefreshMs = 15000) {
  return useQuery({
    queryKey: ["admin", "overview"],
    queryFn: () => adminApi.getOverview(),
    refetchInterval: autoRefreshMs || false,
  });
}

export function useOrdersQuery(params, autoRefreshMs = 15000) {
  return useQuery({
    queryKey: ["admin", "orders", params],
    queryFn: () => adminApi.getOrders(params),
    refetchInterval: autoRefreshMs || false,
    placeholderData: (prev) => prev,
  });
}

export function useCreateOrderMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) => adminApi.createOrder(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "orders"] });
      qc.invalidateQueries({ queryKey: ["admin", "overview"] });
      qc.invalidateQueries({ queryKey: ["admin", "products"] });
      qc.invalidateQueries({ queryKey: ["admin", "audit"] });
    },
  });
}

export function useUpdateOrderStatusMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }) => adminApi.updateOrderStatus(id, status),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "orders"] });
      qc.invalidateQueries({ queryKey: ["admin", "overview"] });
      qc.invalidateQueries({ queryKey: ["admin", "analytics"] });
      qc.invalidateQueries({ queryKey: ["admin", "audit"] });
    },
  });
}

export function useProductsQuery(params) {
  return useQuery({
    queryKey: ["admin", "products", params],
    queryFn: () => adminApi.getProducts(params),
    placeholderData: (prev) => prev,
  });
}

export function useCreateProductMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data) => adminApi.createProduct(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "products"] });
      qc.invalidateQueries({ queryKey: ["admin", "overview"] });
    },
  });
}

export function useUpdateProductMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }) => adminApi.updateProduct(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "products"] });
      qc.invalidateQueries({ queryKey: ["admin", "overview"] });
    },
  });
}

export function useDeleteProductMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id) => adminApi.deleteProduct(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "products"] });
      qc.invalidateQueries({ queryKey: ["admin", "overview"] });
    },
  });
}

export function useCustomersQuery(params) {
  return useQuery({
    queryKey: ["admin", "customers", params],
    queryFn: () => adminApi.getCustomers(params),
    placeholderData: (prev) => prev,
  });
}

export function useStaffQuery(params) {
  return useQuery({
    queryKey: ["admin", "staff", params],
    queryFn: () => adminApi.getStaff(params),
    placeholderData: (prev) => prev,
  });
}

export function useAccessRequestsQuery(enabled = true) {
  return useQuery({
    queryKey: ["admin", "access-requests"],
    queryFn: () => adminApi.getAccessRequests(),
    enabled,
    refetchInterval: enabled ? 15000 : false,
  });
}

export function useApproveAccessMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, role }) => adminApi.approveAccessRequest(id, role),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "access-requests"] });
      qc.invalidateQueries({ queryKey: ["admin", "staff"] });
      qc.invalidateQueries({ queryKey: ["admin", "customers"] });
      qc.invalidateQueries({ queryKey: ["admin", "audit"] });
    },
  });
}

export function useRejectAccessMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id) => adminApi.rejectAccessRequest(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "access-requests"] });
      qc.invalidateQueries({ queryKey: ["admin", "staff"] });
      qc.invalidateQueries({ queryKey: ["admin", "customers"] });
      qc.invalidateQueries({ queryKey: ["admin", "audit"] });
    },
  });
}

export function useUpdateUserRoleMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, role }) => adminApi.updateUserRole(id, role),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "staff"] });
      qc.invalidateQueries({ queryKey: ["admin", "access-requests"] });
      qc.invalidateQueries({ queryKey: ["admin", "customers"] });
      qc.invalidateQueries({ queryKey: ["admin", "audit"] });
    },
  });
}

export function useMessagesQuery(params) {
  return useQuery({
    queryKey: ["admin", "messages", params],
    queryFn: () => adminApi.getMessages(params),
    placeholderData: (prev) => prev,
  });
}

export function useUpdateMessageStatusMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }) => adminApi.updateMessageStatus(id, status),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "messages"] });
      qc.invalidateQueries({ queryKey: ["admin", "overview"] });
      qc.invalidateQueries({ queryKey: ["admin", "audit"] });
    },
  });
}

export function useAnalyticsQuery(enabled = true) {
  return useQuery({
    queryKey: ["admin", "analytics"],
    queryFn: () => adminApi.getAnalytics(),
    enabled,
  });
}

export function useAuditLogsQuery(params, enabled = true) {
  return useQuery({
    queryKey: ["admin", "audit", params],
    queryFn: () => adminApi.getAuditLogs(params),
    enabled,
  });
}
