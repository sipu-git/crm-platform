import React, { lazy, Suspense, useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { usePermission } from "@/features/auth/hooks/use-permission";
import { useAuthPayload } from "@/features/auth/hooks/useAuthPayload";
import { getRoleNavigation } from "@/app/navigation/role-navigation";
import { useAppSelector } from "@/store/hooks";
import type { Profile } from "@/features/profiles/types";
import { NotificationBell } from "./Header/NotificationBell";
import { HeaderSearch } from "./Header/DebouceSearch";
import { ThemeMenu } from "./Header/ThemeMenu";
import { UserMenu } from "./Header/UserMenu";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useProfileMutation } from "@/features/profiles/hooks/useProfile";
import { Sparkles, LogOut, Camera, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "./ui/sidebar";
import { AppSidebar } from "./AppSidebar";

const AICopilotModal = lazy(() => import("@/features/ai/components/AICopilotModal").then((mod) => ({
  default: mod.AICopilotModal,
})));


export default function AppShell({
  tenantSlug,
  tenant,
}: {
  tenantSlug: string;
  tenant?: Profile["tenant"];
}) {
  const [isCopilotOpen, setIsCopilotOpen] = useState(false);
  const [aiPrompt, setAiPrompt] = useState("");
  const location = useLocation();
  const auth = useAuthPayload();
  const tenantState = useAppSelector((state) => state.tenant);
  const appSlug = tenant?.slug || auth?.tenant?.slug || tenantState.currentSlug || tenantSlug;
  const workspaceName = tenant?.name || auth?.tenant?.name || tenantState.tenantName || "Workspace";
  const tenantKey =
    tenant?.tenant_key || auth?.tenant?.tenant_key || tenantState.tenantKey || "Unavailable";
  const showGlobalSearch = auth?.user.role !== "CLIENT";

  React.useEffect(() => {
    const segments = location.pathname.split("/").filter(Boolean);
    if (segments[0] !== appSlug) return;
    const [kind, id] = segments.slice(1);
    if (!(kind === "lead" || kind === "deals" || kind === "invoices") || !id || id === "new")
      return;

    const storageKey = `crm.home.recent.${appSlug}`;
    try {
      const previous = JSON.parse(localStorage.getItem(storageKey) || "[]") as Array<{
        href: string;
        kind: string;
        id: string;
      }>;
      const next = [
        {
          href: location.pathname,
          kind: kind === "lead" ? "lead" : kind === "deals" ? "deal" : "invoice",
          id,
        },
        ...previous.filter((record) => record.href !== location.pathname),
      ].slice(0, 8);
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      localStorage.setItem(
        storageKey,
        JSON.stringify([
          {
            href: location.pathname,
            kind: kind === "lead" ? "lead" : kind === "deals" ? "deal" : "invoice",
            id,
          },
        ]),
      );
    }
  }, [location.pathname, appSlug]);

  React.useEffect(() => {
    const handleOpenAssistant = (event: Event) => {
      const prompt = (event as CustomEvent<{ prompt?: string }>).detail?.prompt ?? "";
      setAiPrompt(prompt);
      setIsCopilotOpen(true);
    };
    window.addEventListener("crm:open-ai", handleOpenAssistant);
    return () => window.removeEventListener("crm:open-ai", handleOpenAssistant);
  }, []);

  return (
    <SidebarProvider key={tenantKey || appSlug}>
      <AppSidebar
        slug={appSlug}
        workspaceName={workspaceName}
        tenantKey={tenantKey}
        logoUrl={tenant?.logoUrl}
      />
      <SidebarInset className="flex flex-col h-screen overflow-hidden">
        <header className="shrink-0 border-b border-border-sidebar-border [background:var(--sidebar)] text-sidebar-foreground">
          {/* Top row: trigger + (desktop search) + actions */}
          <div className="flex h-14 items-center justify-between gap-2 px-4">
            {/* Left: Sidebar trigger */}
            <div className="flex items-center gap-2 shrink-0">
              <SidebarTrigger className="-ml-1 text-primary font-bold" />
            </div>

            {/* Center: Search (desktop only) */}
            {showGlobalSearch && (
              <div className="hidden md:flex flex-1 items-center justify-center max-w-2xl mx-auto px-4">
                <HeaderSearch />
              </div>
            )}

            {/* Right: Notifications, Theme, User Menu */}
            <div className="flex items-center gap-3 shrink-0">
              <NotificationBell tenantSlug={appSlug} />
              <ThemeMenu />
              <UserMenu />
            </div>
          </div>

          {/* Floating AI button */}
          {auth?.user.role !== "CLIENT" && (
            <Button
              variant="default"
              size="icon"
              aria-label="Open AI assistant"
              onClick={() => setIsCopilotOpen(true)}
              className="fixed bottom-6 right-6 z-50 rounded-full "
            >
              <Sparkles aria-hidden="true" />
            </Button>
          )}
        </header>

        {/* Fixed viewport for the routed page — the page itself owns its scroll area */}
        <main className="min-h-0 flex-1 overflow-hidden [background:var(--background)]">
          <div className="h-full overflow-y-auto">
            <Outlet />
          </div>
        </main>
        <div className="bg-background">
          <footer className="max-w-4xl w-full mx-auto text-center text-xs text-slate-500 py-2">
            © {new Date().getFullYear()} Lead Compass CRM. Multi-tenant Enterprise Platform. All
            rights reserved.
          </footer>
        </div>
        {auth?.user.role !== "CLIENT" && (
          <Suspense fallback={null}>
            <AICopilotModal
              isOpen={isCopilotOpen}
              onClose={() => setIsCopilotOpen(false)}
              initialPrompt={aiPrompt}
            />
          </Suspense>
        )}
      </SidebarInset>
    </SidebarProvider>
  );
}
