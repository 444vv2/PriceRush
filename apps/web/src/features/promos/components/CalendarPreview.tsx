"use client";

import { countByDay } from "../calendar-days";
import { usePromoCalendar } from "../usePromoCalendar";
import { DayColumn } from "./DayColumn";

const DAYS = 10;
const BAR_MAX_PX = 240;

/** The promo calendar for people who are not signed in yet: look, no picking. */
export function CalendarPreview() {
  const { calendar } = usePromoCalendar();
  if (!calendar?.length) return null;

  const days = countByDay(calendar, DAYS);
  const max = Math.max(...days.map((day) => day.count), 1);

  return (
    <div>
      <p className="mb-4">Скільки акцій закінчується щодня</p>
      <div className="grid grid-cols-10 items-end gap-2">
        {days.map((day, index) => (
          <div key={day.date} className="flex flex-col gap-1">
            <DayColumn day={day} max={max} maxHeight={BAR_MAX_PX} isOn={index === 0} />
          </div>
        ))}
      </div>
    </div>
  );
}
