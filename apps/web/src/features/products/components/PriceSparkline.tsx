import type { PricePoint } from "../api";

interface PriceSparklineProps {
  points: PricePoint[];
}

const CHART_WIDTH = 600;
const CHART_HEIGHT = 160;
const PADDING = 24;

export function PriceSparkline({ points }: PriceSparklineProps) {
  const values = points.map((point) => Number(point.averagePrice));
  const minValue = Math.min(...values);
  const maxValue = Math.max(...values);
  const valueRange = maxValue - minValue || 1;

  const coordinates = points.map((point, index) => ({
    x: PADDING + (index / (points.length - 1)) * (CHART_WIDTH - PADDING * 2),
    y:
      CHART_HEIGHT -
      PADDING -
      ((Number(point.averagePrice) - minValue) / valueRange) *
        (CHART_HEIGHT - PADDING * 2),
  }));

  const linePath = coordinates
    .map((coord, index) => `${index === 0 ? "M" : "L"} ${coord.x} ${coord.y}`)
    .join(" ");

  return (
    <div className="rounded-lg border border-gray-200 p-4">
      <svg viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`} className="w-full">
        <path d={linePath} fill="none" stroke="#16a34a" strokeWidth={2} />
        {coordinates.map((coord, index) => (
          <circle key={index} cx={coord.x} cy={coord.y} r={3} fill="#16a34a" />
        ))}
      </svg>

      <div className="mt-2 flex justify-between text-xs text-gray-400">
        <span>{formatDateLabel(points[0].date)}</span>
        <span>{formatDateLabel(points[points.length - 1].date)}</span>
      </div>

      <div className="mt-1 flex justify-between text-sm text-gray-500">
        <span>Min: {minValue.toFixed(2)} ₴</span>
        <span>Max: {maxValue.toFixed(2)} ₴</span>
      </div>
    </div>
  );
}

function formatDateLabel(dateString: string): string {
  return new Date(dateString).toLocaleDateString("uk-UA", {
    day: "2-digit",
    month: "2-digit",
  });
}
