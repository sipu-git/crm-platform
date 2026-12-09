import { getRoleNavigation } from "@/app/navigation/role-navigation";
import { usePermission } from "@/features/auth/hooks/use-permission";
import { useLogout } from "@/features/auth/hooks/useAuth";
import { useAuthPayload } from "@/features/auth/hooks/useAuthPayload";
import { useProfileMutation } from "@/features/profiles/hooks/useProfile";
import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarRail } from "./ui/sidebar";
import { Camera, Loader2, LogOut } from "lucide-react";
import { toast } from "sonner";
import { getWorkspaceDashboardPath } from "@/features/auth/utils/workspaces";

export const AppSidebar = React.memo(function AppSidebar({ slug, workspaceName, tenantKey, logoUrl }: {
    slug: string;
    workspaceName: string;
    tenantKey: string;
    logoUrl?: string | null;
}) {
    const { pathname } = useLocation();
    const { canSeeModule } = usePermission();
    const auth = useAuthPayload();
    const role = auth?.user?.role;
    const groups = getRoleNavigation(role);

    const visibleGroups = React.useMemo(() => {
        return groups.map((group) => {
            const visibleItems = group.items.filter(
                (item) =>
                    (!item.roles || (role !== undefined && item.roles.includes(role))) &&
                    (!item.resource || canSeeModule(item.resource)),
            );
            return { ...group, items: visibleItems };
        })
            .filter((group) => group.items.length > 0);
    }, [groups, canSeeModule, role]);

    const navigate = useNavigate();
    const { mutateAsync: logout, isPending: isLoggingOut } = useLogout();

    const handleSignOut = async () => {
        await logout();
        navigate("/login");
    };

    const { uploadLogo } = useProfileMutation();
    const canEditLogo = role === "ADMIN" || role === "SUPER_ADMIN";

    const workspaceInitials = (workspaceName || "Workspace").split(" ").filter(Boolean).slice(0, 2).map((n) => n[0]).join("").toUpperCase() || "W";

    return (
        <Sidebar collapsible="icon">
            <SidebarHeader className="mb-3 border-b dark:border-slate-800 border-border-sidebar-border py-4 text-sidebar-foreground">
                <div
                    className="grid min-w-0 grid-cols-[auto_1fr] items-center gap-x-2.5 gap-y-0 pt-1"
                    title={`${workspaceName} · /${slug} · Tenant key: ${tenantKey}`}
                >
                    {/* ── Logo (spans both rows) ── */}
                    <div className="relative group row-span-2 shrink-0 self-center">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-primary text-primary-foreground font-bold text-xs  border border-border">
                            {logoUrl ? (<img
                                src={logoUrl}
                                alt={`${workspaceName} logo`}
                                className="h-full w-full object-cover"
                            />
                            ) : (
                                <span>{workspaceInitials}</span>
                            )}
                        </div>
                        {canEditLogo && (
                            <label
                                title="Modify Tenant Logo"
                                className="absolute -bottom-1 -right-1 grid h-4 w-4 cursor-pointer place-items-center rounded-full border border-border/70 bg-primary text-primary-foreground transition-transform hover:scale-110 opacity-70 group-hover:opacity-100"
                            >
                                {uploadLogo.isPending ? (
                                    <Loader2 className="h-2.5 w-2.5 animate-spin" />
                                ) : (
                                    <Camera className="h-2.5 w-2.5" />
                                )}
                                <input
                                    type="file"
                                    accept="image/png,image/jpeg,image/jpg,image/webp"
                                    className="hidden"
                                    aria-label="Upload workspace logo"
                                    onChange={async (e) => {
                                        const file = e.target.files?.[0];
                                        if (!file) return;
                                        try {
                                            await uploadLogo.mutateAsync(file);
                                            toast.success("Tenant workspace logo updated");
                                        } catch {
                                            toast.error("Failed to update tenant logo");
                                        }
                                    }}
                                />
                            </label>
                        )}
                    </div>
                    <span
                        className="truncate text-xs font-semibold text-primary leading-tight"
                        title={workspaceName}
                    >
                        {workspaceName}
                    </span>

                    <span
                        className="truncate font-mono text-[10px] text-muted-foreground leading-tight"
                        title={tenantKey}
                    >
                        TENANT ID: {tenantKey}
                    </span>
                </div>
            </SidebarHeader>
            <SidebarContent className="scrollbar-hide">
                {visibleGroups.map((group) => (
                    <SidebarGroup key={group.label}>
                        <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
                        <SidebarGroupContent>
                            <SidebarMenu>
                                {group.items.map((n) => {
                                    const to = n.to === "dashboard" && role
                                        ? getWorkspaceDashboardPath(slug, role)
                                        : `/${slug}/${n.to}`;
                                    const active = pathname === to || pathname.startsWith(to + "/");
                                    const Icon = n.icon;
                                    const label = n.label;
                                    return (
                                        <SidebarMenuItem key={n.to} className="text-muted-foreground font-semibold">
                                            <SidebarMenuButton asChild isActive={active} tooltip={label}>
                                                <Link to={to} aria-current={active ? "page" : undefined}>
                                                    <Icon />
                                                    <span>{label}</span>
                                                </Link>
                                            </SidebarMenuButton>
                                        </SidebarMenuItem>
                                        
                                    );
                                })}
                            </SidebarMenu>
                        </SidebarGroupContent>
                    </SidebarGroup>
                ))}
            </SidebarContent>
            <SidebarFooter className="border-t border-border-sidebar-border">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            tooltip="Sign Out"
                            onClick={handleSignOut}
                            disabled={isLoggingOut}
                            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                        >
                            <LogOut />
                            <span>{isLoggingOut ? "Signing out…" : "Sign Out"}</span>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarFooter>

            <SidebarRail />
        </Sidebar>
    );
});
