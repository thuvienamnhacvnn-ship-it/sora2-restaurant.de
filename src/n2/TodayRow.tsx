"use client";

/* Một dòng giờ mở cửa; dòng của hôm nay (giờ Berlin) sáng lên. */
import { useEffect, useState } from "react";

export function TodayRow({ index, day, time }: { index: number; day: string; time: string }) {
  const [today, setToday] = useState(false);
  useEffect(() => {
    const w = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Berlin", weekday: "short" }).format(new Date());
    setToday(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(w) === index);
  }, [index]);
  return (
    <li className={today ? "is-today" : undefined} aria-current={today ? "date" : undefined}>
      <span>{day}</span>
      <b>{time}</b>
    </li>
  );
}
