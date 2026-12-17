import { Link, useParams } from "react-router";
import DonatePanel from "../components/DonatePanel.jsx";
import FillPhoto from "../components/FillPhoto.jsx";
import { ErrorState, Loading } from "../components/States.jsx";
import { euros, percent, timeAgo } from "../lib/format.js";
import { useCause } from "../lib/queries.js";
import styles from "./CauseDetail.module.css";

const posterFor = (video) => (video?.startsWith("/media/video/") ? video.replace(/\.mp4$/, ".jpg") : undefined);

export default function CauseDetail() {
  const { slug } = useParams();
  const { data, isPending, isError, error, refetch } = useCause(slug);

  if (isPending) return <Loading label="Loading cause" />;
  if (isError) return <div className="page" style={{ paddingTop: "3rem" }}><ErrorState error={error} retry={refetch} /></div>;

  const { cause, recentDonations } = data;

  return (
    <article className={`page ${styles.page}`}>
      <nav aria-label="Breadcrumb" className={styles.crumbs}>
        <Link to="/causes">Causes</Link>
        <span aria-hidden="true">/</span>
        <Link to={`/causes?category=${cause.category}`}>{cause.category}</Link>
      </nav>

      <header className={styles.head}>
        <h1>{cause.title}</h1>
        <p className={styles.summary}>{cause.summary}</p>
      </header>

      <div className={styles.layout}>
        <figure className={styles.figure}>
            <FillPhoto
              src={cause.image}
              alt={cause.title}
              raised={cause.raised}
              goal={cause.goal}
              animate
              priority
              sizes="(min-width: 60rem) 60vw, 100vw"
              className={styles.photo}
            />
            <figcaption className="muted">
              {cause.raised >= cause.goal
                ? "Fully funded. The photo is in full colour."
                : `${percent(cause.raised, cause.goal)}% funded. The colour rises as gifts come in.`}
            </figcaption>
        </figure>

        <aside className={styles.aside}>
          <DonatePanel cause={cause} />
        </aside>

        <div className={styles.main}>
          <section className={styles.story} aria-labelledby="story-title">
            <h2 id="story-title">About this cause</h2>
            {cause.story.split(/\n\s*\n/).map((paragraph) => <p key={paragraph.slice(0, 24)}>{paragraph}</p>)}
          </section>

          {cause.video && (
            <section className={styles.video} aria-labelledby="video-title">
              <h2 id="video-title">See the work</h2>
              <video controls muted playsInline preload="none" poster={posterFor(cause.video)}>
                <source src={cause.video} type="video/mp4" />
              </video>
            </section>
          )}

          <section aria-labelledby="supporters-title" className={styles.supporters}>
            <h2 id="supporters-title">Recent supporters</h2>
            {recentDonations.length === 0 ? (
              <p className="muted">No gifts yet. Yours could be the first.</p>
            ) : (
              <ul>
                {recentDonations.map((gift) => (
                  <li key={gift.id}>
                    <p>
                      <strong>{gift.donorName}</strong> gave {euros(gift.amount)}
                      <time className="muted" dateTime={gift.createdAt}>, {timeAgo(gift.createdAt)}</time>
                    </p>
                    {gift.message && <p className={styles.message}>{gift.message}</p>}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </article>
  );
}
