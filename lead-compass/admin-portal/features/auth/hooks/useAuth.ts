// src/features/auth/hooks/useAuth.ts
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { authApi } from "../apis/auth.api";
import { authKeys } from "../keys/auth.keys";

import { useAppDispatch } from "@/store/hooks";
import { setCurrentTenant, clearTenant } from "@/features/tenant/slice";
import type { AuthResult, LoginPayload } from "../types/auth.types";

export function useAuth() {
    return useQuery({
        queryKey: authKeys.me,
        queryFn: () => authApi.refresh({ refreshToken: getRefreshToken() }).then(r => r.data),
        enabled: Boolean(getRefreshToken()),
        staleTime: Infinity,
        gcTime: 15 * 60_000,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
        refetchOnMount: false,
        retry: false,
    });
}


export function useLogin() {
    const qc = useQueryClient();
    const dispatch = useAppDispatch();
    return useMutation<AuthResult, Error, LoginPayload>({
        mutationFn: (payload: LoginPayload) => authApi.login(payload).then(r => r.data),
        mutationKey: authKeys.login,
        onSuccess: (result) => {
            localStorage.setItem('crm.auth.token', result.accessToken);
            localStorage.setItem('crm.auth.refresh_token', result.refreshToken ?? "");
            if (result.tenant?.tenant_key) {
                dispatch(setCurrentTenant({
                    tenantKey: result.tenant.tenant_key,
                    ...(result.tenant.slug !== undefined ? { slug: result.tenant.slug } : {}),
                    ...(result.tenant.name !== undefined ? { name: result.tenant.name } : {}),
                }));
            } else {
                dispatch(clearTenant());
            }
            qc.setQueryData(authKeys.me, result)
        },
    });
}

export function useLogout() {
    const dispatch = useAppDispatch();
    const qc = useQueryClient();

    return useMutation({
        mutationFn: authApi.logout,
        mutationKey: authKeys.logout,
        onSettled: () => {
            // Clear the local session even if the remote logout request fails.
            localStorage.removeItem('crm.auth.token');
            localStorage.removeItem('crm.auth.refresh_token');
            dispatch(clearTenant());
            qc.clear();
        },
    });
}

/* ---------- USERS ---------- */
export function useUsers() {
    return useQuery({
        queryKey: authKeys.users,
        queryFn: () => authApi.listUsers().then(r => r.data),
        staleTime: 5 * 60_000,
    });
}

/* ---------- Helper ---------- */
function getRefreshToken(): string | null {
    return typeof window !== "undefined" ? localStorage.getItem("crm.auth.refresh_token") : null;
}
