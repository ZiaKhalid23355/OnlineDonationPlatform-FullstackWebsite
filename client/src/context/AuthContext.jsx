// Who is signed in. The session itself lives in an httpOnly cookie the page
// can't read, so the app asks the API (/auth/me) and caches the answer.
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api.js";
import { keys } from "../lib/queries.js";
import { AuthContext } from "./auth.js";

async function fetchMe({ signal }) {
  return (await api("/auth/me", { signal })).user; // null when signed out
}

export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const me = useQuery({ queryKey: keys.me, queryFn: fetchMe, staleTime: 5 * 60_000, retry: false });

  const onSignedIn = ({ user }) => {
    queryClient.setQueryData(keys.me, user);
    queryClient.removeQueries({ queryKey: keys.mine });
    queryClient.removeQueries({ queryKey: ["admin"] });
  };

  const login = useMutation({ mutationFn: (body) => api("/auth/login", { method: "POST", body }), onSuccess: onSignedIn });
  const register = useMutation({ mutationFn: (body) => api("/auth/register", { method: "POST", body }), onSuccess: onSignedIn });
  const demo = useMutation({ mutationFn: (role) => api("/auth/demo", { method: "POST", body: { role } }), onSuccess: onSignedIn });
  const logout = useMutation({
    mutationFn: () => api("/auth/logout", { method: "POST" }),
    onSuccess: () => {
      queryClient.setQueryData(keys.me, null);
      queryClient.removeQueries({ queryKey: keys.mine });
      queryClient.removeQueries({ queryKey: ["admin"] });
    },
  });

  const value = {
    user: me.data ?? null,
    isLoading: me.isPending,
    login,
    register,
    demo,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
