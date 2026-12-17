import { BRAND } from "../config.js";
import styles from "./Logo.module.css";

// A circle filled from the bottom: the same idea as the photos
export default function Logo() {
  return (
    <span className={styles.logo}>
      <svg viewBox="0 0 32 32" aria-hidden="true" className={styles.mark}>
        <circle cx="16" cy="16" r="14" fill="currentColor" />
        <path d="M2.6 19.5A14 14 0 0 0 29.4 19.5Z" fill="var(--marigold)" />
      </svg>
      <span className={styles.word}>{BRAND.toLowerCase()}</span>
    </span>
  );
}
