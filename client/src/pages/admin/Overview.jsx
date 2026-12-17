import { Link } from "react-router";
import StatTiles from "../../components/StatTiles.jsx";
import { ErrorState, Loading } from "../../components/States.jsx";
import ColumnChart from "../../components/charts/ColumnChart.jsx";
import DataTable from "../../components/charts/DataTable.jsx";
import { count, euros, monthLabel, timeAgo } from "../../lib/format.js";
import { useAdmin } from "../../lib/queries.js";
import styles from "./Admin.module.css";

export default function Overview() {
  const { data, isPending, isError, error, refetch } = useAdmin("overview");

  if (isPending) return <Loading />;
  if (isError) return <ErrorState error={error} retry={refetch} />;

  const months = data.byMonth.map((m) => ({
    key: m.month,
    label: monthLabel(m.month),
    longLabel: `${monthLabel(m.month, "long")} ${m.month.slice(0, 4)}`,
    value: m.raised,
    detail: `${count(m.donations)} gifts`,
  }));

  return (
    <div className={styles.section}>
      <StatTiles
        items={[
          { label: "Raised", value: euros(data.totals.raised) },
          { label: "Gifts", value: count(data.totals.donations) },
          { label: "Active causes", value: count(data.counts.activeCauses) },
          { label: "Unread messages", value: count(data.counts.newMessages) },
        ]}
      />

      <div className={styles.overviewGrid}>
        <section className={styles.block} aria-labelledby="ov-month">
          <h2 id="ov-month">Raised in the last 6 months</h2>
          <ColumnChart data={months} formatValue={euros} title="Money raised in each of the last 6 months" />
          <DataTable caption="Money raised by month" columns={["Month", "Raised", "Gifts"]} rows={data.byMonth.map((m) => [monthLabel(m.month, "long"), euros(m.raised), count(m.donations)])} />
        </section>

        <section className={styles.block} aria-labelledby="ov-recent">
          <div className={styles.blockHead}>
            <h2 id="ov-recent">Latest gifts</h2>
            <Link to="/admin/donations">All donations</Link>
          </div>
          <ul className={styles.feed}>
            {data.recentDonations.map((d) => (
              <li key={d.id}>
                <strong>{euros(d.amount)}</strong>
                <span>{d.donorName}, {d.cause.title}</span>
                <time className="muted" dateTime={d.createdAt}>{timeAgo(d.createdAt)}</time>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
