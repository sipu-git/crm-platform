export const enquiriesKeys = {
  all: ["enquiries"] as const,
  lists: () => [...enquiriesKeys.all, "list", activeTenantScope()] as const,
  summarize: () => [...enquiriesKeys.all, "summarize", activeTenantScope()] as const,
  list: (filters?: Record<string, unknown>) => [...enquiriesKeys.lists(), filters ?? {}] as const,
  details: () => [...enquiriesKeys.all, "detail"] as const,
  detail: (id: string) => [...enquiriesKeys.details(), activeTenantScope(), id] as const,
};

function activeTenantScope() {
  if (typeof window === "undefined") return "server";
  return window.localStorage.getItem("crm.tenant.tenant_key") ?? "no-tenant";
}
