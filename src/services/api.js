const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1";

export function getToken() {
  return localStorage.getItem("gym_token");
}

export function setToken(token) {
  if (token) {
    localStorage.setItem("gym_token", token);
  } else {
    localStorage.removeItem("gym_token");
  }
}

export async function apiRequest(endpoint, { method = "GET", body, isBlob = false } = {}) {
  const token = getToken();
  const headers = {};

  if (!isBlob) {
    headers["Content-Type"] = "application/json";
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${endpoint}`, {
    method,
    headers,
    credentials: "include",
    body: body ? JSON.stringify(body) : undefined,
  });

  if (isBlob) {
    if (!res.ok) {
      throw new Error(`Export failed (${res.status})`);
    }
    return res.blob();
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || `Request failed (${res.status})`);
  }
  return data;
}

export const authApi = {
  login: (payload) => apiRequest("/auth/login", { method: "POST", body: payload }),
};

export const plansApi = {
  list: (activeOnly = false) => apiRequest(`/plans${activeOnly ? "?active=true" : ""}`),
  create: (payload) => apiRequest("/plans", { method: "POST", body: payload }),
  update: (id, payload) => apiRequest(`/plans/${id}`, { method: "PATCH", body: payload }),
  toggle: (id) => apiRequest(`/plans/${id}/toggle`, { method: "PATCH" }),
};

export const membersApi = {
  list: (params = "") => apiRequest(`/members${params ? `?${params}` : ""}`),
  expiring: (days = 7) => apiRequest(`/members/expiring?days=${days}`),
  create: (payload) => apiRequest("/members", { method: "POST", body: payload }),
  update: (id, payload) => apiRequest(`/members/${id}`, { method: "PATCH", body: payload }),
  delete: (id) => apiRequest(`/members/${id}`, { method: "DELETE" }),
};

export const paymentsApi = {
  list: (memberId = "") => apiRequest(`/payments${memberId ? `?memberId=${memberId}` : ""}`),
  create: (payload) => apiRequest("/payments", { method: "POST", body: payload }),
};

export const attendanceApi = {
  logs: (params = "") => apiRequest(`/attendance${params ? `?${params}` : ""}`),
  checkIn: (memberId) => apiRequest("/attendance/check-in", { method: "POST", body: { memberId } }),
  checkOut: (id) => apiRequest(`/attendance/${id}/check-out`, { method: "PATCH" }),
};

export const reportsApi = {
  summary: () => apiRequest("/reports/summary"),
  downloadMembersCsv: () => apiRequest("/reports/members.csv", { isBlob: true }),
};