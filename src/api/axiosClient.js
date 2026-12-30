import axios from "axios";
import { ENV } from "../config/env";
import { auth } from "../config/firebase";

const axiosClient = axios.create({
  baseURL: ENV.API_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 20000,
});

axiosClient.interceptors.request.use(async (config) => {
  if (auth.currentUser) {
    const token = await auth.currentUser.getIdToken();
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

axiosClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const payload = error.response?.data;
    const detail = Array.isArray(payload?.meta)
      ? payload.meta.join(", ")
      : Array.isArray(payload?.errors)
        ? payload.errors.join(", ")
        : "";
    const message = detail
      ? `${payload?.message || "Request failed"}: ${detail}`
      : payload?.message || error.message || "Network error";

    const wrapped = new Error(message);
    wrapped.status = error.response?.status;
    return Promise.reject(wrapped);
  }
);

export default axiosClient;
