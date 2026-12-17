import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "../context/auth.js";
import { Loading } from "./States.jsx";

// Guards a group of routes. The API enforces the same rules; this just
// sends people to the right page instead of showing an error.
export default function ProtectedRoute({ role }) {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) return <Loading />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (role && user.role !== role) return <Navigate to="/" replace />;
  return <Outlet />;
}
