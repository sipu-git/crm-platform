import { ProtectedRoute } from "@/components/ProtectedRoutes";
import { usePermission } from "@/features/auth/hooks/use-permission";
import { useCurrentUser } from "@/features/auth/hooks/useCurrentUsers";
import { useUsersPage, useUserMutations } from "@/features/users/hooks/useUsers";
import { PageHeader, ListPagination } from "@/components/ui-kit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Users as UsersIcon, Mail } from "lucide-react";
import { FormAlert, useFormAlert } from "@/components/ui/form-alert";
import { Role, ROLE_OPTIONS } from "@/features/users/types";
import { TeamInviteMemberDialog } from "@/features/users/components/TeamInviteMemberDialog";
import { TeamChangeRoleDialog } from "@/features/users/components/TeamChangeRoleDialog";
import { TeamRemoveMemberDialog } from "@/features/users/components/TeamRemoveMemberDialog";
import { ROLE_DOT, DEFAULT_ROLE_DOT } from "@/features/users/components/TeamStyles";
import React from "react";
import { TeamMembersTable } from "@/features/users/components/TeamMembersTable";
import { TeamInvitationsDrawer } from "../components/TeamInvitationsList";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getClientPage, PAGE_SIZE } from "@/lib/pagination";

export default function TeamPage() {
  const { can } = usePermission();
  const currentUser = useCurrentUser();
  const currentUserId = currentUser.user?.id;

  const [page, setPage] = React.useState(1);
  const { data: userResponse, isLoading, isError, error } = useUsersPage(page);
  const items = userResponse?.data ?? [];
  const pageResult = userResponse?.meta
    ? { items, meta: userResponse.meta }
    : getClientPage(items, page, PAGE_SIZE);
  const { updateRole, remove } = useUserMutations();

  const [inviteOpen, setInviteOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [roleFilter, setRoleFilter] = React.useState<string>("ALL");
  const [sortField, setSortField] = React.useState<"name" | "role">("name");
  const [sortDir, setSortDir] = React.useState<"asc" | "desc">("asc");
  const [pendingChange, setPendingChange] = React.useState<{
    user: any;
    newRole: Role;
  } | null>(null);
  const [pendingRemove, setPendingRemove] = React.useState<any | null>(null);
  const [isInvitationsOpen, setIsInvitationsOpen] = React.useState(false);

  const canManage = can("users:manage");
  const { alert, showSuccess, showError, dismiss } = useFormAlert();

  // Show FormAlert on mutation results instead of toast
  React.useEffect(() => {
    if (updateRole.isSuccess) showSuccess("Role updated successfully");
    if (updateRole.isError) showError(updateRole.error?.message ?? "Failed to update role");
  }, [updateRole.isSuccess, updateRole.isError, updateRole.error]);

  React.useEffect(() => {
    if (remove.isSuccess) showSuccess("Member removed from workspace");
    if (remove.isError) showError(remove.error?.message ?? "Failed to remove user");
  }, [remove.isSuccess, remove.isError, remove.error]);

  const confirmRoleChange = () => {
    if (!pendingChange) return;
    dismiss();
    updateRole.mutate({ userId: pendingChange.user.id, role: pendingChange.newRole });
    setPendingChange(null);
  };

  const confirmRemoveUser = () => {
    if (!pendingRemove) return;
    dismiss();
    remove.mutate(pendingRemove.id);
    setPendingRemove(null);
  };

  const handleSort = (field: "name" | "role") => {
    if (field === sortField) {
      setSortDir(d => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir("asc");
    }
  };

  const filteredItems = React.useMemo(() => {
    let current = items;
    if (roleFilter !== "ALL") current = current.filter(u => u.role === roleFilter);
    const q = query.trim().toLowerCase();
    if (q)
      current = current.filter(
        u => (u.full_name || u.email).toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
      );
    return [...current].sort((a, b) => {
      const aVal = sortField === "name" ? a.full_name || a.email : a.role;
      const bVal = sortField === "name" ? b.full_name || b.email : b.role;
      const cmp = aVal.localeCompare(bVal);
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [items, query, roleFilter, sortField, sortDir]);

  const roleCounts = React.useMemo(() => {
    const counts: Record<string, number> = {};
    for (const u of items) counts[u.role] = (counts[u.role] ?? 0) + 1;
    return counts;
  }, [items]);

  if (isError) {
    return (
      <div className="p-6">
        <div className="rounded-md border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          {error instanceof Error ? error.message : "Couldn't load the team. Try refreshing the page."}
        </div>
      </div>
    );
  }

  const isInitialLoad = isLoading && items.length === 0;
  const chipBase =
    "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors";
  const chipActive = "border-foreground/20 bg-foreground/5 text-foreground";
  const chipIdle = "border-transparent text-muted-foreground hover:bg-muted/60";

  return (
    <ProtectedRoute resource="users">
      <section className="space-y-6">
        <PageHeader
          title="Team Members"
          description="Manage who has access to this workspace and their role."
          actions={
            canManage && (
              <Button onClick={() => setInviteOpen(true)} className=" w-full sm:w-auto">
                <UsersIcon className="mr-2 h-4 w-4" /> Invite Member
              </Button>
            )
          }
        />

        <div className="px-6 pb-6 space-y-4">
          {/* Inline alert for mutation feedback */}
          <FormAlert alert={alert} onDismiss={dismiss} />

          {/* Single card holding every feature of the page */}
          <Card className="overflow-hidden ">
            <CardHeader className="flex flex-col gap-3 border-b sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1">
                <CardTitle className="text-base">
                  Members
                  {!isInitialLoad && (
                    <span className="ml-2 text-sm font-normal text-muted-foreground">{userResponse?.meta?.total ?? items.length}</span>
                  )}
                </CardTitle>
                <CardDescription>Search, filter and manage roles for your workspace.</CardDescription>
              </div>
              {canManage && (
                <Button
                  variant="default"
                  onClick={() => setIsInvitationsOpen(true)}
                  className="w-full sm:w-auto"
                >
                  <Mail className="mr-2 h-4 w-4" /> Pending Invitations
                </Button>
              )}
            </CardHeader>

            <CardContent className="space-y-4 pt-6">
              {/* Toolbar: search + role filters */}
              {!isInitialLoad && items.length > 0 && (
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                  <div className="relative w-full lg:max-w-md">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      value={query}
                      onChange={e => setQuery(e.target.value)}
                      placeholder="Search by name or email..."
                      className="pl-9 bg-background "
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setRoleFilter("ALL")}
                      className={`${chipBase} ${roleFilter === "ALL" ? chipActive : chipIdle}`}
                    >
                      All <span className="text-muted-foreground">{items.length}</span>
                    </button>
                    {ROLE_OPTIONS.map(
                      r =>
                        roleCounts[r] > 0 && (
                          <button
                            key={r}
                            type="button"
                            onClick={() => setRoleFilter(roleFilter === r ? "ALL" : r)}
                            className={`${chipBase} ${roleFilter === r ? chipActive : chipIdle}`}
                          >
                            <span className={`h-1.5 w-1.5 rounded-full ${ROLE_DOT[r] ?? DEFAULT_ROLE_DOT}`} />
                            {r}
                            <span className="text-muted-foreground">{roleCounts[r]}</span>
                          </button>
                        )
                    )}
                  </div>
                </div>
              )}

              {/* Table */}
              <TeamMembersTable
                items={items}
                filteredItems={filteredItems}
                isInitialLoad={isInitialLoad}
                currentUserId={currentUserId}
                canManage={canManage}
                query={query}
                roleFilter={roleFilter}
                sortField={sortField}
                sortDir={sortDir}
                onInvite={() => setInviteOpen(true)}
                onSort={handleSort}
                onChangeRole={(user, newRole) => setPendingChange({ user, newRole })}
                onRemove={user => setPendingRemove(user)}
                onClearFilters={() => {
                  setQuery("");
                  setRoleFilter("ALL");
                }}
              />
              {!isInitialLoad && pageResult.items.length > 0 && (
                <ListPagination meta={pageResult.meta} onPageChange={setPage} />
              )}
            </CardContent>
          </Card>

          {/* Dialogs / drawer stay outside the card (they render in portals) */}
          <TeamInviteMemberDialog open={inviteOpen} onOpenChange={setInviteOpen} />
          <TeamChangeRoleDialog
            open={!!pendingChange}
            pendingChange={pendingChange}
            onOpenChange={isOpen => {
              if (!isOpen) setPendingChange(null);
            }}
            onConfirm={confirmRoleChange}
          />
          <TeamRemoveMemberDialog
            open={!!pendingRemove}
            pendingRemove={pendingRemove}
            onOpenChange={isOpen => {
              if (!isOpen) setPendingRemove(null);
            }}
            onConfirm={confirmRemoveUser}
          />
          <TeamInvitationsDrawer open={isInvitationsOpen} onOpenChange={setIsInvitationsOpen} />
        </div>
      </section>
    </ProtectedRoute>
  );
}
