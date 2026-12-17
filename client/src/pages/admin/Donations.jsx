import { useState } from "react";
import { ErrorState, Loading } from "../../components/States.jsx";
import { euros, shortDate } from "../../lib/format.js";
import { useAdmin } from "../../lib/queries.js";
import styles from "./Admin.module.css";

export default function Donations() {
  const [page, setPage] = useState(1);
  const { data, isPending, isError, error, refetch, isFetching } = useAdmin("donations", { page, limit: 25 });

  if (isPending) return <Loading />;
  if (isError) return <ErrorState error={error} retry={refetch} />;

  return (
    <div className={styles.section}>
      <p className="muted">{data.total.toLocaleString("en-IE")} donations, newest first. Emails are partly hidden in the public demo.</p>
      <div className={`${styles.tableWrap} ${isFetching ? styles.refreshing : ""}`}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th scope="col">Date</th>
              <th scope="col">Donor</th>
              <th scope="col">Cause</th>
              <th scope="col">Reference</th>
              <th scope="col" className={styles.num}>Amount</th>
            </tr>
          </thead>
          <tbody>
            {data.donations.map((d) => (
              <tr key={d.id}>
                <td>{shortDate(d.createdAt)}</td>
                <td>
                  <span className={styles.strong}>{d.donorName}</span>
                  <span className={styles.sub}>
                    {[d.isAnonymous && "Anonymous on site", d.registered ? "Account" : "Guest", d.email].filter(Boolean).join(", ")}
                  </span>
                </td>
                <td>{d.cause?.title ?? "Deleted cause"}</td>
                <td className={styles.mono}>{d.reference}</td>
                <td className={styles.num}>{euros(d.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <nav className={styles.pager} aria-label="Pages">
        <button type="button" className="button button--small" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</button>
        <span>Page {data.page} of {data.pages}</span>
        <button type="button" className="button button--small" disabled={page >= data.pages} onClick={() => setPage((p) => p + 1)}>Next</button>
      </nav>
    </div>
  );
}
