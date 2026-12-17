import { Link } from "react-router";
import CauseProgress from "../components/CauseProgress.jsx";
import StatTiles from "../components/StatTiles.jsx";
import { ErrorState, Loading } from "../components/States.jsx";
import BarList from "../components/charts/BarList.jsx";
import ColumnChart from "../components/charts/ColumnChart.jsx";
import DataTable from "../components/charts/DataTable.jsx";
import { count, euros, monthLabel, timeAgo } from "../lib/format.js";
import { useImpact } from "../lib/queries.js";
import styles from "./Impact.module.css";

const gifts = (n) => (n === 1 ? "1 gift" : `${count(n)} gifts`);

export default function Impact() {
  const { data, isPending, isError, error, refetch } = useImpact();

  if (isPending) return <Loading label="Loading impact" />;
  if (isError) return <div className="page" style={{ paddingTop: "3rem" }}><ErrorState error={error} retry={refetch} /></div>;

  const { totals, byMonth, byCategory, topCauses, recentDonations } = data;
  const months = byMonth.map((m, i) => ({
    key: m.month,
    label: monthLabel(m.month),
    longLabel: `${monthLabel(m.month, "long")} ${m.month.slice(0, 4)}${i === byMonth.length - 1 ? " so far" : ""}`,
    value: m.raised,
    detail: gifts(m.donations),
  }));
  const categories = byCategory.map((c) => ({ key: c.category, label: c.category, value: c.raised, detail: gifts(c.donations) }));

  return (
    <div className={`page ${styles.page}`}>
      <header className={styles.head}>
        <h1>Impact</h1>
        <p className="muted measure">
          Every number on this page is calculated live from the donation records. Give to any cause and it updates here
          straight away.
        </p>
      </header>

      <section className={styles.hero} aria-label="Totals">
        <p className={styles.heroLabel}>Raised so far</p>
        <p className={styles.heroValue}>{euros(totals.raised)}</p>
        <StatTiles
          items={[
            { label: "Gifts", value: count(totals.donations) },
            { label: "Donors", value: count(totals.donors) },
            { label: "Average gift", value: euros(totals.averageGift) },
            { label: "Causes fully funded", value: count(totals.causesFullyFunded) },
          ]}
        />
      </section>

      <div className={styles.charts}>
        <section className={styles.panel} aria-labelledby="month-title">
          <div>
            <h2 id="month-title">Raised each month</h2>
            <p className="muted">The last 12 months. The current month is still in progress.</p>
          </div>
          <ColumnChart data={months} formatValue={euros} title="Money raised each month over the last 12 months" />
          <DataTable caption="Money raised each month" columns={["Month", "Raised", "Gifts"]} rows={months.map((m) => [m.longLabel, euros(m.value), count(byMonth.find((b) => b.month === m.key).donations)])} />
        </section>

        <section className={styles.panel} aria-labelledby="category-title">
          <div>
            <h2 id="category-title">Raised by area</h2>
            <p className="muted">All-time totals for each of the five areas.</p>
          </div>
          <BarList data={categories} formatValue={euros} title="Money raised by area" />
          <DataTable caption="Money raised by area" columns={["Area", "Raised", "Gifts"]} rows={byCategory.map((c) => [c.category, euros(c.raised), count(c.donations)])} />
        </section>
      </div>

      <div className={styles.lower}>
        <section className={styles.panel} aria-labelledby="top-title">
          <h2 id="top-title">Most funded causes</h2>
          <ol className={styles.top}>
            {topCauses.map((cause) => (
              <li key={cause.slug}>
                <Link to={`/causes/${cause.slug}`} className={styles.topName}>{cause.title}</Link>
                <CauseProgress raised={cause.raised} goal={cause.goal} />
              </li>
            ))}
          </ol>
        </section>

        <section className={styles.panel} aria-labelledby="latest-title">
          <h2 id="latest-title">Latest gifts</h2>
          <ul className={styles.latest}>
            {recentDonations.map((gift) => (
              <li key={gift.id}>
                <strong>{euros(gift.amount)}</strong>
                <span>
                  {gift.donorName} to <Link to={`/causes/${gift.cause.slug}`}>{gift.cause.title}</Link>
                </span>
                <time className="muted" dateTime={gift.createdAt}>{timeAgo(gift.createdAt)}</time>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
