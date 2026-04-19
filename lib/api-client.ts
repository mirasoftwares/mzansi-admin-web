const API_BASE_URL = process.env.NEXT_PUBLIC_ADMIN_API_URL || "http://localhost:8081";

async function fetchApi<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = typeof window !== "undefined" ? localStorage.getItem("admin_token") : null;

  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: "An error occurred" }));
    throw new Error(error.message || `API error: ${response.status}`);
  }

  return response.json();
}

export const adminApi = {
  auth: {
    login: (email: string, password: string) =>
      fetchApi<{ success: boolean; data: { token: string } }>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      }),
    me: () =>
      fetchApi<{
        success: boolean;
        data: { id: string; email: string; fullName?: string; role: string };
      }>("/api/auth/me"),
  },

  users: {
    list: (page = 0, size = 20) =>
      fetchApi<{
        success: boolean;
        data: Array<{ id: string; email: string; fullName?: string; role: string }>;
        pagination: { page: number; size: number; total: number };
      }>(`/api/users?page=${page}&size=${size}`),
    updateRole: (id: string, role: string) =>
      fetchApi<{ success: boolean; data: { id: string; role: string } }>(
        `/api/users/${id}/role`,
        { method: "PATCH", body: JSON.stringify({ role }) }
      ),
    delete: (id: string) =>
      fetchApi<{ success: boolean; data: { deleted: boolean } }>(
        `/api/users/${id}`,
        { method: "DELETE" }
      ),
  },

  analytics: {
    overview: () =>
      fetchApi<{
        success: boolean;
        data: {
          totals: {
            cards: number;
            messages: number;
            contributions: number;
            shareEvents: number;
            newUsers: number;
          };
        };
      }>("/api/analytics/overview"),
    timeseries: (days = 30, metric = "cards") =>
      fetchApi<{ success: boolean; data: Array<{ date: string; value: number }> }>(
        `/api/analytics/timeseries?days=${days}&metric=${metric}`
      ),
  },

  audit: {
    list: (page = 0, size = 50) =>
      fetchApi<{
        success: boolean;
        data: Array<{
          id: string;
          action: string;
          resourceType?: string;
          createdAt: string;
        }>;
        pagination: { page: number; size: number; total: number };
      }>(`/api/audit?page=${page}&size=${size}`),
  },

  settings: {
    get: () =>
      fetchApi<{
        success: boolean;
        data: Array<{ key: string; value: unknown }>;
      }>("/api/settings"),
    update: (key: string, value: unknown) =>
      fetchApi<{ success: boolean; data: { key: string; value: unknown } }>(
        `/api/settings/${key}`,
        { method: "PUT", body: JSON.stringify({ value }) }
      ),
  },

  templates: {
    list: (params?: { occasion?: string; page?: number; limit?: number }) => {
      const queryParams = new URLSearchParams();
      if (params?.occasion) queryParams.set("occasion", params.occasion);
      if (params?.page) queryParams.set("page", String(params.page));
      if (params?.limit) queryParams.set("limit", String(params.limit));
      const query = queryParams.toString() ? `?${queryParams.toString()}` : "";
      return fetchApi<{
        success: boolean;
        data: {
          templates: Template[];
          pagination: { page: number; limit: number; total: number; totalPages: number };
        };
      }>(`/api/templates${query}`);
    },
    get: (id: string) =>
      fetchApi<{ success: boolean; data: Template }>(`/api/templates/${id}`),
    create: (data: CreateTemplateInput) =>
      fetchApi<{ success: boolean; data: Template }>("/api/templates", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    update: (id: string, data: Partial<CreateTemplateInput>) =>
      fetchApi<{ success: boolean; data: Template }>(`/api/templates/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      }),
    delete: (id: string) =>
      fetchApi<{ success: boolean; message: string }>(`/api/templates/${id}`, {
        method: "DELETE",
      }),
    toggle: (id: string) =>
      fetchApi<{ success: boolean; data: Template }>(`/api/templates/${id}/toggle`, {
        method: "PATCH",
      }),
  },
};

export interface Template {
  id: string;
  name: string;
  description: string | null;
  config: TemplateConfig;
  preview: string;
  occasions: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TemplateConfig {
  background?: string;
  pattern?: string;
  border?: string;
  textColor?: string;
  accentColor?: string;
  shadowColor?: string;
  stickyNoteColors?: string[];
  typography?: {
    headingFont?: string;
    bodyFont?: string;
  };
  elements?: {
    showLogo?: boolean;
    logoPosition?: "top-left" | "top-right" | "bottom-left" | "bottom-right";
    showDate?: boolean;
  };
}

export interface CreateTemplateInput {
  name: string;
  description?: string;
  preview: string;
  config?: TemplateConfig;
  occasions?: string[];
  isActive?: boolean;
}

export const VALID_OCCASIONS = [
  "birthday",
  "christmas",
  "anniversary",
  "wedding",
  "graduation",
  "thank-you",
  "condolence",
  "celebration",
  "general",
] as const;
