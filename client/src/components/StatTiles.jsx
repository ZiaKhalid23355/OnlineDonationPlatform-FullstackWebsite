import styles from "./StatTiles.module.css";

// A row of headline numbers: [{ label, value }]
export default function StatTiles({ items }) {
  return (
    <dl className={styles.tiles}>
      {items.map((item) => (
        <div key={item.label} className={styles.tile}>
          <dt>{item.label}</dt>
          <dd>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
