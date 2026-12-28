import { formatCount, formatDay, parseIsoDay, plural } from "@/lib/format";
import type { CalendarDay } from "../calendar-days";
import { DayColumn } from "./DayColumn";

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
        className="grid min-w-[1088px] items-end gap-2"
        style={{ gridTemplateColumns: `repeat(${days.length}, minmax(44px, 1fr))` }}
      >
        {days.map((day, index) => {
          const { date, count } = day;
          const isMonthStart = index === 0 || monthOf(date) !== monthOf(days[index - 1].date);
          return (
            <div key={date} className="flex flex-col gap-1">
              <button
                type="button"
                aria-pressed={selected === date}
                aria-label={`${formatDay(date)}: ${formatCount(count)} ${plural(count, ["акція", "акції", "акцій"])}`}
                disabled={count === 0}
                onClick={() => onSelect(date)}
                className="group flex h-40 flex-col justify-end gap-1 disabled:opacity-50"
              >
                <DayColumn
                  day={day}
                  max={max}
                  maxHeight={BAR_MAX_PX}
                  isOn={selected ? selected === date : index === 0}
                />
              </button>
              <span className="h-5 w-0 text-sm whitespace-nowrap text-muted">
                {isMonthStart && monthOf(date)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
