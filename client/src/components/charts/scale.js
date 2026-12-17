// Round axis ticks: 0, 5K, 10K... chosen so there are about 4 steps
export function niceTicks(max, target = 4) {
  if (max <= 0) return [0, 1];
  const rough = max / target;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => s >= rough);
  const ticks = [];
  for (let v = 0; v <= max + step * 0.001; v += step) ticks.push(v);
  if (ticks.at(-1) < max) ticks.push(ticks.at(-1) + step);
  return ticks;
}

const compact = new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR", notation: "compact", maximumFractionDigits: 1 });
const full = new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });

// One style per axis: full under €10,000, compact once the axis reaches it
export const tickFormatter = (maxTick) => (v) => (maxTick >= 10_000 ? compact.format(v) : full.format(v));

// A bar with a 4px rounded data-end and a square baseline
export function columnPath(x, y, width, height, r = 4) {
  if (height <= 0) return "";
  const radius = Math.min(r, height, width / 2);
  return `M${x},${y + height}V${y + radius}Q${x},${y} ${x + radius},${y}H${x + width - radius}Q${x + width},${y} ${x + width},${y + radius}V${y + height}Z`;
}

export function barPath(x, y, width, height, r = 4) {
  if (width <= 0) return "";
  const radius = Math.min(r, width, height / 2);
  return `M${x},${y}H${x + width - radius}Q${x + width},${y} ${x + width},${y + radius}V${y + height - radius}Q${x + width},${y + height} ${x + width - radius},${y + height}H${x}Z`;
}
