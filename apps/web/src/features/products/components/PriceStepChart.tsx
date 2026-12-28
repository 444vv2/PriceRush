import type { PricePoint } from "../api";
import { formatPrice } from "@/lib/format";

const WIDTH = 600;
const HEIGHT = 200;

/** Average price over time. Steps, because a price holds until it is changed, the last one until now. */
export function PriceStepChart({ points }: { points: PricePoint[] }) {
  const values = points.map((point) => Number(point.averagePrice));
  const times = points.map((point) => new Date(point.date).getTime());
  const min = Math.min(...values);
  const max = Math.max(...values);
  const start = times[0];
  const span = endOfToday() - start;

  const x = (index: number) => ((times[index] - start) / span) * WIDTH;
  // A price that never changed runs through the middle.
  const y = (value: number) => (max === min ? HEIGHT / 2 : ((max - value) / (max - min)) * HEIGHT);
  const path = values
    .map((value, i) => (i === 0 ? `M0 ${y(value)}` : `H${x(i)}V${y(value)}`))
    .join("")
    .concat(`H${WIDTH}`);
  const levels = max === min ? [max] : [max, min];

  return (
    <figure
      role="img"
      aria-label={`Середня ціна з ${formatDate(points[0].date)} до сьогодні: від ${formatPrice(min)} до ${formatPrice(max)} грн`}
    >
      <div className="flex gap-3">
        <div
          className="flex flex-col text-sm text-muted"
          style={{ justifyContent: levels.length > 1 ? "space-between" : "center" }}
        >
          {levels.map((level) => (
            <span key={level} className="-my-2.5 text-right">
              {formatPrice(level)}
            </span>
          ))}
        </div>
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          preserveAspectRatio="none"
          className="h-40 min-w-0 flex-1 overflow-visible"
        >
          {levels.map((level) => (
            <line key={level} x2={WIDTH} y1={y(level)} y2={y(level)} className="stroke-line" vectorEffect="non-scaling-stroke" />
          ))}
          <path d={path} fill="none" strokeWidth={2} strokeLinejoin="round" className="stroke-ink" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
      <div className="mt-4 flex justify-between text-sm text-muted">
        <span>{formatDate(points[0].date)}</span>
        <span>сьогодні</span>
      </div>
    </figure>
  );
}

// The api sends midnight in Kyiv, which is the day before further west.
const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("uk-UA", { day: "numeric", month: "long", timeZone: "Europe/Kyiv" });

const endOfToday = () => new Date().setHours(24, 0, 0, 0);
