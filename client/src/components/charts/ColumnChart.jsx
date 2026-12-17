import { useState } from "react";
import { columnPath, niceTicks, tickFormatter } from "./scale.js";
import { useWidth } from "./useWidth.js";
import styles from "./charts.module.css";

// Single-series column chart (e.g. money raised per month).
// data: [{ key, label, longLabel, value, detail }]
export default function ColumnChart({ data, height = 260, formatValue, title, labelLast = true }) {
  const [ref, width] = useWidth();
  const [active, setActive] = useState(null);

  const margin = { top: 28, right: 8, bottom: 30, left: 52 };
  const plotW = Math.max(0, width - margin.left - margin.right);
  const plotH = height - margin.top - margin.bottom;

  const ticks = niceTicks(Math.max(...data.map((d) => d.value)));
  const top = ticks.at(-1);
  const formatTick = tickFormatter(top);
  const band = plotW / data.length;
  const barW = Math.min(24, band * 0.6);
  const y = (v) => margin.top + plotH - (v / top) * plotH;

  const last = data.at(-1);
  const hovered = active === null ? null : data[active];

  return (
    <div ref={ref} className={styles.chart}>
      <svg width={width} height={height} role="img" aria-label={title}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={margin.left} x2={width - margin.right} y1={y(t)} y2={y(t)} className={styles.grid} />
            <text x={margin.left - 8} y={y(t)} dy="0.32em" textAnchor="end" className={styles.tick}>{formatTick(t)}</text>
          </g>
        ))}

        {data.map((d, i) => {
          const cx = margin.left + band * i + band / 2;
          const barH = (d.value / top) * plotH;
          const showLabel = (i % Math.ceil(data.length / Math.max(1, Math.floor(plotW / 44))) === 0) || i === data.length - 1;
          return (
            <g key={d.key}>
              <path d={columnPath(cx - barW / 2, y(d.value), barW, barH)} className={`${styles.column} ${active === i ? styles.columnActive : ""}`} />
              {showLabel && (
                <text x={cx} y={height - 10} textAnchor="middle" className={styles.tick}>{d.label}</text>
              )}
              {/* The hit target is the whole column band, not just the painted bar */}
              <rect
                x={margin.left + band * i}
                y={margin.top}
                width={band}
                height={plotH}
                fill="transparent"
                tabIndex={0}
                aria-label={`${d.longLabel}: ${formatValue(d.value)}${d.detail ? `, ${d.detail}` : ""}`}
                onPointerEnter={() => setActive(i)}
                onPointerLeave={() => setActive(null)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
                className={styles.hit}
              />
            </g>
          );
        })}

        {labelLast && last && (
          <text x={margin.left + band * (data.length - 0.5)} y={y(last.value) - 8} textAnchor="middle" className={styles.valueLabel}>
            {formatValue(last.value)}
          </text>
        )}
      </svg>

      {hovered && (
        <div
          className={styles.tooltip}
          style={{
            left: Math.min(Math.max(margin.left + band * (active + 0.5), 70), width - 70),
            top: Math.max(0, y(hovered.value) - 12),
          }}
          aria-hidden="true"
        >
          <strong>{formatValue(hovered.value)}</strong>
          <span>{hovered.longLabel}</span>
          {hovered.detail && <span>{hovered.detail}</span>}
        </div>
      )}
    </div>
  );
}
