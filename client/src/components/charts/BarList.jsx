import { useState } from "react";
import { barPath } from "./scale.js";
import { useWidth } from "./useWidth.js";
import styles from "./charts.module.css";

// Ranked horizontal bars, one hue, value at the tip.
// data: [{ key, label, value, detail }] (already sorted, largest first)
export default function BarList({ data, formatValue, title }) {
  const [ref, width] = useWidth();
  const [active, setActive] = useState(null);

  const rowH = 44;
  const labelW = Math.min(150, width * 0.34);
  const valueW = 76;
  const barH = 20;
  const max = Math.max(...data.map((d) => d.value), 1);
  const plotW = Math.max(0, width - labelW - valueW);
  const height = data.length * rowH;

  return (
    <div ref={ref} className={styles.chart}>
      <svg width={width} height={height} role="img" aria-label={title}>
        <line x1={labelW} x2={labelW} y1={0} y2={height} className={styles.grid} />
        {data.map((d, i) => {
          const w = (d.value / max) * plotW;
          const top = i * rowH + (rowH - barH) / 2;
          return (
            <g key={d.key}>
              <text x={labelW - 12} y={top + barH / 2} dy="0.32em" textAnchor="end" className={styles.rowLabel}>{d.label}</text>
              <path d={barPath(labelW, top, w, barH)} className={`${styles.column} ${active === i ? styles.columnActive : ""}`} />
              <text x={labelW + w + 8} y={top + barH / 2} dy="0.32em" className={styles.valueLabel}>{formatValue(d.value)}</text>
              <rect
                x={0}
                y={i * rowH}
                width={width}
                height={rowH}
                fill="transparent"
                tabIndex={0}
                aria-label={`${d.label}: ${formatValue(d.value)}${d.detail ? `, ${d.detail}` : ""}`}
                onPointerEnter={() => setActive(i)}
                onPointerLeave={() => setActive(null)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
                className={styles.hit}
              />
            </g>
          );
        })}
      </svg>
      {active !== null && data[active].detail && (
        <div className={styles.tooltip} style={{ left: Math.min(labelW + (data[active].value / max) * plotW / 2, width - 80), top: active * rowH + 4 }} aria-hidden="true">
          <strong>{formatValue(data[active].value)}</strong>
          <span>{data[active].label}</span>
          <span>{data[active].detail}</span>
        </div>
      )}
    </div>
  );
}
