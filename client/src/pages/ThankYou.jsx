import { Link, useLocation, useParams } from "react-router";
import { ErrorState, Loading } from "../components/States.jsx";
import { useAuth } from "../context/auth.js";
import { euros, shortDate } from "../lib/format.js";
import { useReceipt } from "../lib/queries.js";
import styles from "./ThankYou.module.css";

export default function ThankYou() {
  const { reference } = useParams();
  const { state } = useLocation();
  const { user } = useAuth();
  const { data, isPending, isError, error } = useReceipt(reference, state?.receipt);

  if (isPending) return <Loading label="Loading receipt" />;
  if (isError) return <div className="page" style={{ paddingTop: "3rem" }}><ErrorState error={error} /></div>;

  const { receipt } = data;

  return (
    <div className={`page ${styles.page}`}>
      <div className={styles.copy}>
        <h1>Thank you. {receipt.cause.title} just got a little more colourful.</h1>
        <p className={styles.lede}>
          Your gift of {euros(receipt.amount)} has been added to the cause. Its photo and the impact page already show it.
        </p>
        <div className={styles.actions}>
          <Link to={`/causes/${receipt.cause.slug}`} className="button button--primary">See the cause</Link>
          {user ? (
            <Link to="/my-donations" className="button">My donations</Link>
          ) : (
            <Link to="/causes" className="button">Give to another cause</Link>
          )}
        </div>
      </div>

      <section className={styles.receipt} aria-labelledby="receipt-title">
        <h2 id="receipt-title">Receipt</h2>
        <dl>
          <div><dt>Reference</dt><dd className={styles.ref}>{receipt.reference}</dd></div>
          <div><dt>Cause</dt><dd>{receipt.cause.title}</dd></div>
          <div><dt>Amount</dt><dd>{euros(receipt.amount)}</dd></div>
          <div><dt>From</dt><dd>{receipt.donorName}</dd></div>
          <div><dt>Date</dt><dd>{shortDate(receipt.createdAt)}</dd></div>
          {receipt.message && <div><dt>Message</dt><dd>{receipt.message}</dd></div>}
        </dl>
        <p className={styles.demo}>Demo receipt. No payment was taken and this is not a tax receipt.</p>
      </section>
    </div>
  );
}
