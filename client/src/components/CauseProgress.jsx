import { euros, percent } from "../lib/format.js";
import styles from "./CauseProgress.module.css";

export default function CauseProgress({ raised, goal, donationCount, size = "normal" }) {
  const pct = percent(raised, goal);
  const funded = raised >= goal;

  return (
    <div className={`${styles.progress} ${size === "large" ? styles.large : ""}`}>
      <div className={styles.bar} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.min(pct, 100)} aria-label="Funding progress">
        <span style={{ width: `${Math.min(pct, 100)}%` }} className={funded ? styles.funded : undefined} />
      </div>
      <p className={styles.text}>
        <strong>{euros(raised)}</strong> raised of {euros(goal)}
        <span className={funded ? styles.fundedText : styles.pct}>{funded ? "Goal reached" : `${pct}%`}</span>
      </p>
      {donationCount !== undefined && (
        <p className={styles.count}>{donationCount === 1 ? "1 gift" : `${donationCount.toLocaleString("en-IE")} gifts`}</p>
      )}
    </div>
  );
}
