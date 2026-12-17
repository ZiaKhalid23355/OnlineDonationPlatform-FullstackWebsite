// The site's signature: a cause photo that is black-and-white above the
// funding line and full colour below it. The higher the line, the closer
// the cause is to its goal.
import { imageSet } from "../lib/format.js";
import styles from "./FillPhoto.module.css";

export default function FillPhoto({ src, alt = "", raised, goal, animate = false, sizes = "(min-width: 60rem) 33vw, 100vw", className = "", priority = false }) {
  const progress = goal > 0 ? Math.min(100, (raised / goal) * 100) : 0;
  const image = imageSet(src);

  return (
    <div
      className={`${styles.photo} ${animate ? styles.animate : ""} ${className}`}
      style={{ "--p": progress }}
      role="img"
      aria-label={alt}
    >
      <img {...image} sizes={sizes} alt="" className={styles.base} loading={priority ? "eager" : "lazy"} decoding="async" />
      <img {...image} sizes={sizes} alt="" className={styles.colour} loading={priority ? "eager" : "lazy"} decoding="async" />
      {progress < 100 && <span className={styles.line} aria-hidden="true" />}
    </div>
  );
}
