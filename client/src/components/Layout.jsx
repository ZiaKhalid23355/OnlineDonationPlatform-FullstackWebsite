import { useState } from "react";
import { Link, NavLink, Outlet, ScrollRestoration, useNavigate } from "react-router";
import { AUTHOR, BRAND } from "../config.js";
import { useAuth } from "../context/auth.js";
import Logo from "./Logo.jsx";
import styles from "./Layout.module.css";

const NAV = [
  { to: "/causes", label: "Causes" },
  { to: "/impact", label: "Impact" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];

function AccountLinks({ onNavigate }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) {
    return (
      <Link to="/login" className="button button--small button--quiet" onClick={onNavigate}>
        Sign in
      </Link>
    );
  }

  const signOut = () => logout.mutate(undefined, { onSuccess: () => navigate("/") });

  return (
    <>
      {user.role === "admin" ? (
        <NavLink to="/admin" className={styles.navLink} onClick={onNavigate}>Admin</NavLink>
      ) : (
        <NavLink to="/my-donations" className={styles.navLink} onClick={onNavigate}>My donations</NavLink>
      )}
      <button type="button" className="button button--small button--quiet" onClick={signOut} disabled={logout.isPending}>
        Sign out
      </button>
    </>
  );
}

function Header() {
  const [open, setOpen] = useState(false);

  // Close the mobile menu when any link in it is followed
  const closeOnLink = (e) => {
    if (e.target.closest("a")) setOpen(false);
  };

  return (
    <header className={styles.header}>
      <div className={`page ${styles.bar}`}>
        <Link to="/" className={styles.home} aria-label={`${BRAND} home`}>
          <Logo />
        </Link>

        <button
          type="button"
          className={styles.menuButton}
          aria-expanded={open}
          aria-controls="site-menu"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? "Close" : "Menu"}
        </button>

        <nav id="site-menu" className={`${styles.menu} ${open ? styles.open : ""}`} aria-label="Main" onClick={closeOnLink}>
          <ul className={styles.links}>
            {NAV.map((item) => (
              <li key={item.to}>
                <NavLink to={item.to} className={styles.navLink}>{item.label}</NavLink>
              </li>
            ))}
          </ul>
          <div className={styles.account}>
            <AccountLinks onNavigate={() => setOpen(false)} />
            <Link to="/causes" className="button button--small button--primary">Donate</Link>
          </div>
        </nav>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className={`${styles.footer} on-dark`}>
      <div className={`page ${styles.footerGrid}`}>
        <div className={styles.footerBrand}>
          <Logo />
          <p>Give to a cause and watch it fill in.</p>
        </div>
        <nav aria-label="Footer">
          <ul className={styles.footerLinks}>
            {NAV.map((item) => (
              <li key={item.to}><Link to={item.to}>{item.label}</Link></li>
            ))}
            <li><Link to="/login">Sign in</Link></li>
          </ul>
        </nav>
        <p className={styles.credit}>
          {BRAND} is a fictional charity built as a portfolio project by{" "}
          <a href={AUTHOR.linkedin} target="_blank" rel="noreferrer">{AUTHOR.name}</a>. No real donations are
          collected. <a href={AUTHOR.repo} target="_blank" rel="noreferrer">View the source on GitHub</a>.
        </p>
      </div>
    </footer>
  );
}

export default function Layout() {
  return (
    <>
      <a href="#main" className={styles.skip}>Skip to content</a>
      <p className={styles.demo}>
        This is a demo. Donations are simulated, no money is taken, and the data resets every day.
      </p>
      <Header />
      <main id="main" className={styles.main}>
        <Outlet />
      </main>
      <Footer />
      <ScrollRestoration />
    </>
  );
}
