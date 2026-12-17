import { Link } from "react-router";

export default function NotFound() {
  return (
    <div className="page" style={{ display: "grid", gap: "1.25rem", paddingTop: "4rem", justifyItems: "start" }}>
      <h1>This page doesn't exist</h1>
      <p className="muted">The link may be old, or the page has moved.</p>
      <Link to="/causes" className="button button--primary">Browse causes</Link>
    </div>
  );
}
