import { addDays, differenceInCalendarDays, format, isSameMonth, startOfMonth, startOfWeek } from "date-fns";
import { ja } from "date-fns/locale";

export type GanttViewMode = "day" | "week" | "month";

export const DAY_WIDTH: Record<GanttViewMode, number> = {
  day: 36,
  week: 14,
  month: 6,
};

export const ROW_HEIGHT = 40;

export function dateToX(date: Date, rangeStart: Date, dayWidth: number): number {
  return differenceInCalendarDays(date, rangeStart) * dayWidth;
}

export function xToDayOffset(x: number, dayWidth: number): number {
  return Math.round(x / dayWidth);
}

export interface HeaderSegment {
  label: string;
  x: number;
  width: number;
  isToday?: boolean;
}

export function buildDayHeader(days: Date[], dayWidth: number): HeaderSegment[] {
  const today = new Date(new Date().toDateString());
  return days.map((d, i) => ({
    label: format(d, "d", { locale: ja }),
    x: i * dayWidth,
    width: dayWidth,
    isToday: d.getTime() === today.getTime(),
  }));
}

export function buildWeekHeader(days: Date[], dayWidth: number): HeaderSegment[] {
  const segments: HeaderSegment[] = [];
  let i = 0;
  while (i < days.length) {
    const weekStart = startOfWeek(days[i]);
    let span = 0;
    while (i + span < days.length && startOfWeek(days[i + span]).getTime() === weekStart.getTime()) {
      span++;
    }
    segments.push({
      label: format(days[i], "M/d", { locale: ja }),
      x: i * dayWidth,
      width: span * dayWidth,
    });
    i += span;
  }
  return segments;
}

export function buildMonthHeader(days: Date[], dayWidth: number): HeaderSegment[] {
  const segments: HeaderSegment[] = [];
  let i = 0;
  while (i < days.length) {
    const monthStart = startOfMonth(days[i]);
    let span = 0;
    while (i + span < days.length && isSameMonth(days[i + span], monthStart)) {
      span++;
    }
    segments.push({
      label: format(days[i], "yyyy年M月", { locale: ja }),
      x: i * dayWidth,
      width: span * dayWidth,
    });
    i += span;
  }
  return segments;
}

export function getDaysArray(start: Date, end: Date): Date[] {
  const count = Math.max(differenceInCalendarDays(end, start) + 1, 1);
  return Array.from({ length: count }, (_, i) => addDays(start, i));
}
