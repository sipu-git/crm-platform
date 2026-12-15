import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { enquiriesKeys } from "../keys/enquiries.keys";
import { enquiriesApi } from "../apis/enquiries.api";
import type { CreateEnquiryInput, Enquiry } from "../types/enquiry.types";
import type { PaginatedResponse } from "@/lib/pagination";
import { leadsKeys } from "@/features/leads/keys/leads.keys";
import { contactsKeys } from "@/features/contacts/keys/contacts.keys";
import { companiesKeys } from "@/features/companies/keys/companies.keys";

export function useEnquiries(params: { page: number; limit: number; search?: string; status?: string }) {
  return useQuery({
    queryKey: enquiriesKeys.list(params),
    queryFn: () => enquiriesApi.getPage(params),
    placeholderData: keepPreviousData,
    staleTime: 60_000,
    refetchOnWindowFocus: true,
  });
}

export function useSummarizedEnquiries() {
  return useQuery({
    queryKey: enquiriesKeys.summarize(),
    queryFn: () => enquiriesApi.getSummarized(),
    staleTime: 60_000,
    refetchOnWindowFocus: true,
  });
}

export function useEnquiry(id?: string) {
  return useQuery({
    queryKey: enquiriesKeys.detail(id ?? "new"),
    queryFn: () => id ? enquiriesApi.getById(id) : Promise.reject(new Error("missing id")),
    enabled: Boolean(id),
    staleTime: 60_000,
    retry: 1,
  });
}

export function useCreateEnquiry() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateEnquiryInput) => enquiriesApi.create(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: enquiriesKeys.lists() });
      queryClient.invalidateQueries({ queryKey: enquiriesKeys.summarize() });
    },
  });
}

export function useApproveEnquiry() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => enquiriesApi.approve(id),
    onSuccess: (_data, id) => {
      queryClient.setQueryData<Enquiry>(enquiriesKeys.detail(id), (current) =>
        current
          ? { ...current, enquiryStatus: "APPROVED", isApproved: true }
          : current,
      );
      queryClient.setQueriesData<PaginatedResponse<Enquiry>>(
        { queryKey: enquiriesKeys.lists() },
        (current) => current
          ? {
              ...current,
              data: current.data.map((enquiry) => enquiry.id === id
                ? { ...enquiry, enquiryStatus: "APPROVED", isApproved: true }
                : enquiry),
            }
          : current,
      );
      queryClient.invalidateQueries({ queryKey: enquiriesKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: enquiriesKeys.lists() });
      queryClient.invalidateQueries({ queryKey: enquiriesKeys.summarize() });
      queryClient.invalidateQueries({ queryKey: leadsKeys.list() });
      queryClient.invalidateQueries({ queryKey: contactsKeys.list() });
      queryClient.invalidateQueries({ queryKey: companiesKeys.list() });
    },
  });
}

export function useRejectEnquiry() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => enquiriesApi.reject(id),
    onSuccess: (updatedEnquiry, id) => {
      queryClient.setQueryData<Enquiry>(enquiriesKeys.detail(id), (current) =>
        current ? { ...current, ...updatedEnquiry } : updatedEnquiry,
      );

      queryClient.setQueryData<Enquiry[]>(enquiriesKeys.lists(), (current = []) =>
        current.map((row) => row.id === id ? { ...row, ...updatedEnquiry } : row),
      );

      queryClient.invalidateQueries({ queryKey: enquiriesKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: enquiriesKeys.lists() });
      queryClient.invalidateQueries({ queryKey: enquiriesKeys.summarize() });
      queryClient.invalidateQueries({ queryKey: leadsKeys.list() });
      queryClient.invalidateQueries({ queryKey: contactsKeys.list() });
      queryClient.invalidateQueries({ queryKey: companiesKeys.list() });
    },
  });
}

export function useDeleteEnquiry() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => enquiriesApi.remove(id),
    onSuccess: (_data, id) => {
      queryClient.setQueryData<Enquiry[]>(enquiriesKeys.lists(), (current = []) =>
        current.filter((row) => row.id !== id),
      );

      queryClient.removeQueries({ queryKey: enquiriesKeys.detail(id), exact: true });

      queryClient.invalidateQueries({ queryKey: enquiriesKeys.lists() });
      queryClient.invalidateQueries({ queryKey: enquiriesKeys.summarize() });
      queryClient.invalidateQueries({ queryKey: leadsKeys.list() });
      queryClient.invalidateQueries({ queryKey: contactsKeys.list() });
      queryClient.invalidateQueries({ queryKey: companiesKeys.list() });
    },
  });
}
