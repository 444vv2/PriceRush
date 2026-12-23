import { cn } from "@/lib/cn";
import { formatCount, formatDay, parseIsoDay, plural } from "@/lib/format";

export interface CalendarDay {
  date: string;
  count: number;
}

interface PromoCalendarProps {
  days: CalendarDay[];
  /** null: no day is picked and the first one is highlighted. */
  selected: string | null;
  onSelect: (date: string) => void;
}

const BAR_MAX_PX = 100;

const monthOf = (date: string) =>
  parseIsoDay(date).toLocaleDateString("uk-UA", { month: "long" });

/** One column per day: how many promos end then. */
export function PromoCalendar({ days, selected, onSelect }: PromoCalendarProps) {
  const max = Math.max(...days.map((day) => day.count), 1);

  return (
    <div className="-mx-4 overflow-x-auto overflow-y-hidden px-4 py-1 sm:-mx-10 sm:px-10">
      <div
        className="grid min-w-[1040px] items-end gap-1.5"
        style={{ gridTemplateColumns: `repeat(${days.length}, minmax(44px, 1fr))` }}
      >
        {days.map(({ date, count }, index) => {
          const isOn = selected ? selected === date : index === 0;
          const isMonthStart = index === 0 || monthOf(date) !== monthOf(days[index - 1].date);
          return (
            <div key={date} className="flex flex-col gap-1">
              <button
                type="button"
                aria-pressed={selected === date}
                aria-label={`${formatDay(date)}: ${formatCount(count)} ${plural(count, ["акція", "акції", "акцій"])}`}
                disabled={count === 0}
                onClick={() => onSelect(date)}
                className="group flex h-44 flex-col justify-end gap-1.5 disabled:opacity-50"
              >
                <span className={cn("text-center text-sm", isOn ? "font-semibold text-accent" : "text-muted")}>
                  {formatCount(count)}
                </span>
                {/* Square root: next to 5 000 promos a day with 10 would be invisible. */}
                <span
                  className={cn("rounded", isOn ? "bg-accent" : "bg-bar group-enabled:group-hover:bg-muted")}
                  style={{ height: Math.max(4, Math.sqrt(count / max) * BAR_MAX_PX) }}
                />
                <span
                  className={cn(
                    "rounded-md py-1 text-center font-display text-xl font-semibold",
                    isOn && "bg-accent text-board",
                  )}
                >
                  {parseIsoDay(date).getDate()}
                </span>
              </button>
              <span className="h-6 w-0 text-[15px] whitespace-nowrap text-muted">
                {isMonthStart && monthOf(date)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
