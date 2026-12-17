import { Link } from "react-router";
import { Empty, ErrorState, Loading } from "../components/States.jsx";
import { useAuth } from "../context/auth.js";
import { euros, imageSet, shortDate } from "../lib/format.js";
import { useMyDonations } from "../lib/queries.js";
import styles from "./MyDonations.module.css";

export default function MyDonations() {
  const { user } = useAuth();
  const { data, isPending, isError, error, refetch } = useMyDonations();

  return (
    <div className={`page ${styles.page}`}>
      <header className={styles.head}>
        <h1>My donations</h1>
        {data && data.summary.donationCount > 0 && (
          <p className={styles.summary}>
            {user.name}, you've given <strong>{euros(data.summary.totalGiven)}</strong> in {data.summary.donationCount}{" "}
            {data.summary.donationCount === 1 ? "gift" : "gifts"} to {data.summary.causesSupported}{" "}
            {data.summary.causesSupported === 1 ? "cause" : "causes"}.
          </p>
        )}
      </header>

      {isPending ? (
        <Loading label="Loading your donations" />
      ) : isError ? (
        <ErrorState error={error} retry={refetch} />
      ) : data.donations.length === 0 ? (
        <Empty title="No donations yet" action={<Link to="/causes" className="button button--primary">Find a cause</Link>}>
          Gifts you make while signed in will appear here.
        </Empty>
      ) : (
        <ul className={styles.list}>
          {data.donations.map((d) => (
            <li key={d.id} className={styles.row}>
              <img {...imageSet(d.cause.image)} sizes="5rem" alt="" className={styles.thumb} loading="lazy" />
              <div className={styles.what}>
                <Link to={`/causes/${d.cause.slug}`} className={styles.cause}>{d.cause.title}</Link>
                <span className="muted">
                  {shortDate(d.createdAt)}{d.isAnonymous ? ", given anonymously" : ""}
                </span>
                {d.message && <span className={styles.message}>{d.message}</span>}
              </div>
              <div className={styles.amount}>
                <strong>{euros(d.amount)}</strong>
                <Link to={`/thank-you/${d.reference}`} className={styles.receipt}>Receipt</Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
