"use client";

import { useState } from "react";
import { DayPicker, type DateRange } from "@daypicker/react";
import "@daypicker/react/style.css";

function calendarDay(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default function TripDates() {
  const [range, setRange] = useState<DateRange>();
  const start = range?.from && calendarDay(range.from);
  const end = range?.to && calendarDay(range.to);

  return (
    <>
      <DayPicker
        mode="range"
        defaultMonth={new Date(2026, 10, 1)}
        resetOnSelect
        disabled={new Date(2026, 10, 27)}
        excludeDisabled
        selected={range}
        onSelect={(next, day) => {
          if (range?.from && !range.to && day < range.from) {
            setRange({ from: day, to: undefined });
          } else {
            setRange(next);
          }
        }}
        footer={
          !start ? "Choose a start date." :
          !end ? `Start: ${start}. Choose an end date.` :
          `${start} to ${end}`
        }
      />
      {start && end && (
        <>
          <input type="hidden" name="start" value={start} />
          <input type="hidden" name="end" value={end} />
        </>
      )}
    </>
  );
}
