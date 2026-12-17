import { Link } from "react-router";
import FillPhoto from "./FillPhoto.jsx";
import CauseProgress from "./CauseProgress.jsx";
import styles from "./CauseTile.module.css";

export default function CauseTile({ cause, sizes }) {
  return (
    <article className={styles.tile}>
      <FillPhoto src={cause.image} alt="" raised={cause.raised} goal={cause.goal} sizes={sizes} />
      <div className={styles.body}>
        <p className={styles.category}>{cause.category}</p>
        <h3>
          <Link to={`/causes/${cause.slug}`} className={styles.link}>{cause.title}</Link>
        </h3>
        <p className={styles.summary}>{cause.summary}</p>
        <CauseProgress raised={cause.raised} goal={cause.goal} />
      </div>
    </article>
  );
}
