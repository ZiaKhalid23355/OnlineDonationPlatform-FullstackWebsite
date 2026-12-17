import { NavLink, Outlet } from "react-router";
import { useAuth } from "../../context/auth.js";
import styles from "./Admin.module.css";

const TABS = [
  { to: "/admin", label: "Overview", end: true },
  { to: "/admin/causes", label: "Causes" },
  { to: "/admin/donations", label: "Donations" },
  { to: "/admin/messages", label: "Messages" },
];

export default function AdminLayout() {
  const { user } = useAuth();

  return (
    <div className={`page ${styles.page}`}>
      <header className={styles.head}>
        <div>
          <h1>Admin</h1>
          <p className="muted">Signed in as {user.name}. In the public demo, changes are undone at the daily reset.</p>
        </div>
        <nav aria-label="Admin sections" className={styles.tabs}>
          {TABS.map((tab) => (
            <NavLink key={tab.to} to={tab.to} end={tab.end} className={styles.tab}>{tab.label}</NavLink>
          ))}
        </nav>
      </header>
      <Outlet />
    </div>
  );
}
