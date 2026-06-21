"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useMemo, useState } from "react";
import {
  getAvailabilityStatus,
  type AvailabilityItem
} from "@/lib/microcms";

type CalendarCell = {
  day?: number;
  item?: AvailabilityItem;
  iso?: string;
};

function buildCalendar(items: AvailabilityItem[], offset: number) {
  const itemMap = new Map(items.map((item) => [item.date.slice(0, 10), item]));
  const base = new Date();
  const target = new Date(base.getFullYear(), base.getMonth() + offset, 1);
  const year = target.getFullYear();
  const month = target.getMonth();
  const first = new Date(year, month, 1);
  const last = new Date(year, month + 1, 0);
  const cells: CalendarCell[] = [];

  for (let i = 0; i < first.getDay(); i += 1) cells.push({});

  for (let day = 1; day <= last.getDate(); day += 1) {
    const isoDate = new Date(year, month, day).toISOString().slice(0, 10);
    cells.push({ day, iso: isoDate, item: itemMap.get(isoDate) });
  }

  return { cells, label: `${year}年${month + 1}月` };
}

export function CalendarView({ availability }: { availability: AvailabilityItem[] }) {
  const [monthOffset, setMonthOffset] = useState(0);
  const calendar = useMemo(
    () => buildCalendar(availability, monthOffset),
    [availability, monthOffset]
  );

  return (
    <article className="calendarCard">
      <div className="calendarHead">
        <div className="calendarTitleControls">
          <button
            type="button"
            aria-label="前の月を表示"
            onClick={() => setMonthOffset((current) => current - 1)}
          >
            <ChevronLeft size={20} />
          </button>
          <h3>{calendar.label}</h3>
          <button
            type="button"
            aria-label="次の月を表示"
            onClick={() => setMonthOffset((current) => current + 1)}
          >
            <ChevronRight size={20} />
          </button>
        </div>
        <div className="legend">
          <span className="dot available" />対応可
          <span className="dot working" />予定あり
          <span className="dot unavailable" />対応不可
        </div>
      </div>
      <div className="calendarWeek">
        {["日", "月", "火", "水", "木", "金", "土"].map((day) => (
          <span key={day}>{day}</span>
        ))}
      </div>
      <div className="calendarGrid">
        {calendar.cells.map((cell, index) => (
          <div className="calendarCell" key={`${cell.iso ?? "blank"}-${index}`}>
            {cell.day ? (
              <>
                <span className="dayNumber">{cell.day}</span>
                {cell.item ? <CalendarStatus item={cell.item} /> : <span className="emptyStatus">-</span>}
              </>
            ) : null}
          </div>
        ))}
      </div>
    </article>
  );
}

function CalendarStatus({ item }: { item: AvailabilityItem }) {
  const status = getAvailabilityStatus(item);
  return <span className={`calendarStatus ${status.className}`}>{status.label}</span>;
}
