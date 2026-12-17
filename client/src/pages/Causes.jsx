import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import CauseTile from "../components/CauseTile.jsx";
import { Empty, ErrorState, Loading } from "../components/States.jsx";
import { CATEGORY_COPY } from "../config.js";
import { useCauses } from "../lib/queries.js";
import styles from "./Causes.module.css";

const SORTS = [
  ["featured", "Featured"],
  ["closest-to-goal", "Closest to goal"],
  ["most-funded", "Most funded"],
  ["newest", "Newest"],
];

export default function Causes() {
  // Filters live in the URL, so a filtered list can be shared or bookmarked
  const [params, setParams] = useSearchParams();
  const category = params.get("category") ?? "";
  const sort = params.get("sort") ?? "featured";
  const [search, setSearch] = useState(params.get("q") ?? "");
  const q = params.get("q") ?? "";

  const update = (key, value) => {
    // Start from the live URL, not this render's copy: a debounced search can
    // fire after a filter click, and a stale copy would undo that click.
    const next = new URLSearchParams(window.location.search);
    if (value && !(key === "sort" && value === "featured")) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  // Wait for a pause in typing before searching
  useEffect(() => {
    const timer = setTimeout(() => {
      if (search.trim() !== q) update("q", search.trim());
    }, 300);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- update is recreated each render; only typing should trigger this
  }, [search]);

  const causes = useCauses({ category, q, sort });
  const categories = causes.data?.categories ?? Object.keys(CATEGORY_COPY);
  const list = causes.data?.causes ?? [];

  return (
    <div className={`page ${styles.page}`}>
      <header className={styles.head}>
        <h1>Causes</h1>
        <p className="muted measure">
          {category ? CATEGORY_COPY[category] : "Every cause has a goal. The photo fills with colour as donations get closer to it."}
        </p>
      </header>

      <div className={styles.controls}>
        <div className={styles.chips} role="group" aria-label="Filter by category">
          <button type="button" className={styles.chip} aria-pressed={!category} onClick={() => update("category", "")}>
            All
          </button>
          {categories.map((name) => (
            <button key={name} type="button" className={styles.chip} aria-pressed={category === name} onClick={() => update("category", name)}>
              {name}
            </button>
          ))}
        </div>

        <div className={styles.tools}>
          <label className={styles.search}>
            <span className="visually-hidden">Search causes</span>
            <input type="search" className="input" placeholder="Search causes" value={search} onChange={(e) => setSearch(e.target.value)} />
          </label>
          <label className={styles.sort}>
            <span>Sort by</span>
            <select className="input" value={sort} onChange={(e) => update("sort", e.target.value)}>
              {SORTS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
        </div>
      </div>

      {causes.isPending ? (
        <Loading label="Loading causes" />
      ) : causes.isError ? (
        <ErrorState error={causes.error} retry={causes.refetch} />
      ) : list.length === 0 ? (
        <Empty
          title="No causes match"
          action={<button type="button" className="button button--small" onClick={() => { setSearch(""); setParams({}, { replace: true }); }}>Clear filters</button>}
        >
          Try a different search or category.
        </Empty>
      ) : (
        <>
          <p className={styles.count} aria-live="polite">{list.length === 1 ? "1 cause" : `${list.length} causes`}</p>
          <div className={`${styles.grid} ${causes.isFetching ? styles.refreshing : ""}`}>
            {list.map((cause) => (
              <CauseTile key={cause.slug} cause={cause} sizes="(min-width: 70rem) 25vw, (min-width: 40rem) 50vw, 100vw" />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
