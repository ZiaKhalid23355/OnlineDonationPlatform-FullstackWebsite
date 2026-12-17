// Every server read the app makes, as React Query hooks. Keys are shared
// so a donation can refresh causes, impact and history in one go.
import { useQuery } from "@tanstack/react-query";
import { api } from "./api.js";

export const keys = {
  me: ["me"],
  causes: (params) => ["causes", params],
  cause: (slug) => ["cause", slug],
  impact: ["impact"],
  mine: ["mine"],
  receipt: (ref) => ["receipt", ref],
  admin: (part, params) => ["admin", part, params].filter(Boolean),
};

export function useCauses(params = {}) {
  const search = new URLSearchParams(Object.entries(params).filter(([, v]) => v)).toString();
  return useQuery({
    queryKey: keys.causes(params),
    queryFn: ({ signal }) => api(`/causes${search ? `?${search}` : ""}`, { signal }),
    placeholderData: (previous) => previous,
  });
}

export const useCause = (slug) =>
  useQuery({ queryKey: keys.cause(slug), queryFn: ({ signal }) => api(`/causes/${slug}`, { signal }) });

export const useImpact = () => useQuery({ queryKey: keys.impact, queryFn: ({ signal }) => api("/impact", { signal }) });

export const useMyDonations = () =>
  useQuery({ queryKey: keys.mine, queryFn: ({ signal }) => api("/donations/mine", { signal }) });

export const useReceipt = (reference, initial) =>
  useQuery({
    queryKey: keys.receipt(reference),
    queryFn: ({ signal }) => api(`/donations/receipt/${reference}`, { signal }),
    initialData: initial ? { receipt: initial } : undefined,
  });

export const useAdmin = (part, params) => {
  const search = params ? `?${new URLSearchParams(params)}` : "";
  return useQuery({
    queryKey: keys.admin(part, params),
    queryFn: ({ signal }) => api(`/admin/${part}${search}`, { signal }),
    placeholderData: (previous) => previous,
  });
};
