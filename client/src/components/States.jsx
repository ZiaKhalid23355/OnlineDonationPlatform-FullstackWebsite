import { Link } from "react-router";
import styles from "./States.module.css";

export function Loading({ label = "Loading" }) {
  return (
    <div className={styles.loading} role="status">
      <span className={styles.dot} />
      <span className="visually-hidden">{label}</span>
    </div>
  );
}

export function ErrorState({ error, retry }) {
  return (
    <div className={styles.box} role="alert">
      <h2>{error?.status === 404 ? "Not found" : "This didn't load"}</h2>
      <p className="muted">{error?.message ?? "Something went wrong."}</p>
      {retry && error?.status !== 404 && (
        <button type="button" className="button button--small" onClick={() => retry()}>Try again</button>
      )}
      {error?.status === 404 && <Link className="button button--small" to="/causes">Browse causes</Link>}
    </div>
  );
}

export function Empty({ title, children, action }) {
  return (
    <div className={styles.box}>
      <h3>{title}</h3>
      {children && <p className="muted">{children}</p>}
      {action}
    </div>
  );
}
