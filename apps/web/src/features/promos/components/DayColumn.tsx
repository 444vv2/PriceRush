import { cn } from "@/lib/cn";
import { formatCount, parseIsoDay } from "@/lib/format";
import type { CalendarDay } from "../calendar-days";

interface DayColumnProps {
  day: CalendarDay;
  /** The count that gets the tallest bar. */
  max: number;
  maxHeight: number;
  isOn: boolean;
}

/** One day of the calendar: how many promos end then, as a number and a bar. */
export function DayColumn({ day, max, maxHeight, isOn }: DayColumnProps) {
  return (
    <>
      <span className={cn("text-center text-sm", isOn ? "text-ink" : "text-muted")}>
        {formatCount(day.count)}
      </span>
      {/* Square root: next to 5 000 promos a day with 10 would be invisible. */}
      <span
        className={cn("rounded-xs", isOn ? "bg-accent" : "bg-bar group-enabled:group-hover:bg-muted")}
        style={{ height: Math.max(4, Math.sqrt(day.count / max) * maxHeight) }}
      />
      <span
        className={cn(
          "rounded py-1 text-center font-display text-xl font-semibold",
          isOn && "bg-accent text-on-accent",
        )}
      >
        {parseIsoDay(day.date).getDate()}
      </span>
    </>
  );
}
