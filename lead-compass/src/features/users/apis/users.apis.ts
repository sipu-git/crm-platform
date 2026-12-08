import { api } from "@/api/client";
import { parsePaginatedResponse, type PaginatedResponse, type PaginationParams } from "@/lib/pagination";
import type { Invite, InvitePayload, InviteResult, UpdateRolePayload, SearchPersonResult } from "../types";

export const userApi = {
  listPage: async (params: PaginationParams): Promise<PaginatedResponse<Invite>> => {
    const res = await api.get<unknown>("/users", { params });
    return parsePaginatedResponse(res.data);
  },
  list: async (): Promise<Invite[]> => {
    const res = await api.get("/users");
    return res.data.data as Invite[];
  },

  invite: async (payload: InvitePayload): Promise<InviteResult> => {
    const res = await api.post("/users/invite", payload);
    return res.data.data as InviteResult;
  },

  updateRole: async ({ userId, role }: UpdateRolePayload): Promise<Invite> => {
    const res = await api.patch(`/users/${userId}/role`, { role });
    return res.data.data as Invite;
  },

  remove: async (userId: string): Promise<void> => {
    await api.delete(`/users/${userId}`);
  },

  // Invitation endpoints
  listInvites: async (): Promise<Invite[]> => {
    const res = await api.get("/users/invites");
    return res.data.data as Invite[];
  },

  listInvitesPage: async (params: PaginationParams): Promise<PaginatedResponse<Invite>> => {
    const res = await api.get<unknown>("/users/invites", { params });
    return parsePaginatedResponse<Invite>(res.data);
  },

  resendInvite: async (inviteId: string): Promise<void> => {
    await api.post(`/users/invites/${inviteId}/resend`);
  },

  revokeInvite: async (inviteId: string): Promise<void> => {
    await api.delete(`/users/invites/${inviteId}`);
  },

  // Global search for invite dialog
  searchPeople: async (query: string): Promise<SearchPersonResult[]> => {
    const res = await api.get("/users/search-people", { params: { q: query } });
    return res.data.data as SearchPersonResult[];
  },
};
