import { createContext, useContext } from "react";

export const AuthContext = createContext(null);

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside <AuthProvider>");
  return context;
}

// Where each kind of account lands after signing in
export const homeFor = (user) => (user?.role === "admin" ? "/admin" : "/my-donations");
