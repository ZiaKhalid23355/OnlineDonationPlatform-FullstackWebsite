import { Link } from "react-router";
import CauseTile from "../components/CauseTile.jsx";
import FillPhoto from "../components/FillPhoto.jsx";
import { Loading } from "../components/States.jsx";
import { count, euros, percent, timeAgo } from "../lib/format.js";
import { useCauses, useImpact } from "../lib/queries.js";
import styles from "./Home.module.css";

// One cause from each category, for the hero
function onePerCategory(causes) {
  const seen = new Set();
  return causes.filter((c) => !seen.has(c.category) && seen.add(c.category)).slice(0, 5);
}

function Hero({ causes }) {
  const columns = onePerCategory(causes);

  return (
    <section className={`page ${styles.hero}`} aria-labelledby="hero-title">
      <div className={styles.heroText}>
        <h1 id="hero-title" className={styles.heroTitle}>Give to a cause and watch it fill in.</h1>
        <p className={styles.lede}>
          Every photo here fills with colour as donations reach its goal. Pick a cause, give what you can, and see the
          progress move the moment your gift lands.
        </p>
        <div className={styles.actions}>
          <Link to="/causes" className="button button--primary">Find a cause</Link>
          <Link to="/impact" className="button">See where the money goes</Link>
        </div>
      </div>

      <div className={styles.columns}>
        {columns.map((cause) => (
          <Link key={cause.slug} to={`/causes/${cause.slug}`} className={styles.column}>
            <FillPhoto
              src={cause.image}
              alt={`${cause.title}, ${percent(cause.raised, cause.goal)}% funded`}
              raised={cause.raised}
              goal={cause.goal}
              animate
              priority
              sizes="(min-width: 60rem) 12vw, 30vw"
              className={styles.columnPhoto}
            />
            <span className={styles.columnPct}>{percent(cause.raised, cause.goal)}%</span>
            <span className={styles.columnName}>{cause.title}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

function Totals({ totals, causeCount }) {
  return (
    <p className={`page ${styles.totals}`}>
      <strong>{euros(totals.raised)}</strong> raised from {count(totals.donations)} gifts across {causeCount} causes so far.
    </p>
  );
}

const STEPS = [
  ["Choose a cause", "Browse causes by what matters to you, from clean water to disaster relief. Each one shows its goal and how close it is."],
  ["Give in under a minute", "Pick an amount, add your name or stay anonymous, and confirm. You can give as a guest or with an account."],
  ["Watch it fill in", "Your gift is added to the cause straight away. Its photo fills further, and the impact page updates for everyone."],
];

export default function Home() {
  const causes = useCauses({ sort: "featured" });
  const impact = useImpact();

  if (causes.isPending) return <Loading />;
  const list = causes.data?.causes ?? [];
  const featured = list.filter((c) => c.featured).slice(0, 3);

  return (
    <>
      <Hero causes={list} />
      {impact.data && <Totals totals={impact.data.totals} causeCount={list.length} />}

      <section className={`page ${styles.section}`} aria-labelledby="featured-title">
        <div className={styles.sectionHead}>
          <h2 id="featured-title">Featured causes</h2>
          <Link to="/causes" className={styles.more}>All {list.length} causes</Link>
        </div>
        <div className={styles.featured}>
          {featured.map((cause) => (
            <CauseTile key={cause.slug} cause={cause} sizes="(min-width: 60rem) 33vw, 100vw" />
          ))}
        </div>
      </section>

      <section className={`page ${styles.section}`} aria-labelledby="how-title">
        <h2 id="how-title">How giving works</h2>
        <ol className={styles.steps}>
          {STEPS.map(([title, text]) => (
            <li key={title}>
              <h3>{title}</h3>
              <p className="muted">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      {impact.data?.recentDonations?.length > 0 && (
        <section className={`page ${styles.section} ${styles.recent}`} aria-labelledby="recent-title">
          <div className={styles.sectionHead}>
            <h2 id="recent-title">Latest gifts</h2>
            <Link to="/impact" className={styles.more}>Full impact report</Link>
          </div>
          <ul className={styles.gifts}>
            {impact.data.recentDonations.slice(0, 6).map((gift) => (
              <li key={gift.id}>
                <span className={styles.giftAmount}>{euros(gift.amount)}</span>
                <span>
                  {gift.donorName} gave to <Link to={`/causes/${gift.cause.slug}`}>{gift.cause.title}</Link>
                </span>
                <time className="muted" dateTime={gift.createdAt}>{timeAgo(gift.createdAt)}</time>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
