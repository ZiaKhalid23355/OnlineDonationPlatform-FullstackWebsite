import { Link } from "react-router";
import { AUTHOR, BRAND } from "../config.js";
import styles from "./About.module.css";

const STACK = [
  ["Frontend", "React 19, React Router, TanStack Query, CSS Modules, built with Vite"],
  ["Backend", "Node.js, Express 5, Mongoose, zod validation"],
  ["Database", "MongoDB Atlas, with transactions so donation totals never drift"],
  ["Security", "httpOnly cookie sessions (JWT), bcrypt, role-based access, rate limits, Helmet"],
  ["Quality", "47 API tests (Vitest, Supertest, in-memory MongoDB), ESLint, GitHub Actions CI"],
  ["Hosting", "Vercel (static site and serverless API), daily demo reset with Vercel Cron"],
];

export default function About() {
  return (
    <div className={`page ${styles.page}`}>
      <header className={styles.head}>
        <h1>Small gifts, made visible.</h1>
        <p className={styles.lede}>
          {BRAND} brings together causes in five areas: the environment, health, education, community and emergency
          relief. Every cause shows exactly how much it has raised, and every gift is counted the moment it's made.
        </p>
      </header>

      <div className={styles.split}>
        <img src="/media/site/about-1280.webp" alt="A group of children sitting together on a classroom floor" className={styles.photo} loading="lazy" />
        <div className={styles.points}>
          <section>
            <h2>Open numbers</h2>
            <p className="muted">
              The totals on every cause and on the <Link to="/impact">impact page</Link> are calculated from the actual
              donation records, not typed in by hand.
            </p>
          </section>
          <section>
            <h2>Your choice of privacy</h2>
            <p className="muted">
              Give with your name, or anonymously. Email addresses are only used for receipts and are never shown on the
              site.
            </p>
          </section>
          <section>
            <h2>Give your way</h2>
            <p className="muted">Donate as a guest in under a minute, or create an account to keep a history of your gifts.</p>
          </section>
        </div>
      </div>

      <section className={styles.video} aria-labelledby="stories-title">
        <h2 id="stories-title">Stories from the field</h2>
        <video controls muted playsInline preload="none" poster="/media/video/stories.jpg">
          <source src="/media/video/stories.mp4" type="video/mp4" />
        </video>
      </section>

      <section className={styles.project} aria-labelledby="project-title">
        <div className={styles.projectIntro}>
          <h2 id="project-title">About this project</h2>
          <p>
            {BRAND} is a fictional charity. This site is a full-stack MERN portfolio project by {AUTHOR.name}, built to
            show a production-style web app end to end: data modelling, a secure REST API, automated tests and a
            responsive interface. The checkout is a demo, so no payments are taken.
          </p>
          <div className={styles.links}>
            <a className="button button--primary" href={AUTHOR.repo} target="_blank" rel="noreferrer">Source code on GitHub</a>
            <a className="button" href={AUTHOR.linkedin} target="_blank" rel="noreferrer">{AUTHOR.name} on LinkedIn</a>
          </div>
        </div>
        <dl className={styles.stack}>
          {STACK.map(([term, detail]) => (
            <div key={term}>
              <dt>{term}</dt>
              <dd>{detail}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
