import dayjs from 'dayjs';
import isToday from 'dayjs/plugin/isToday';
import isYesterday from 'dayjs/plugin/isYesterday';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);
dayjs.extend(isToday);
dayjs.extend(isYesterday);

export type Period = 'week' | 'month' | 'year';

export const DATE_FMT = 'YYYY-MM-DD';

/** Inclusive [start, end] date bounds for a period, `offset` periods back from now. */
export function periodRange(period: Period, offset = 0): { start: string; end: string } {
  const unit = period; // dayjs accepts 'week' | 'month' | 'year'
  const ref = dayjs().subtract(offset, unit);
  return {
    start: ref.startOf(unit).format(DATE_FMT),
    end: ref.endOf(unit).format(DATE_FMT),
  };
}

/** The period immediately before the current one (for % comparisons). */
export function previousPeriodRange(period: Period): { start: string; end: string } {
  return periodRange(period, 1);
}

export function currentMonthKey(): string {
  return dayjs().format('YYYY-MM');
}

export function monthKeyOf(date: string | Date): string {
  return dayjs(date).format('YYYY-MM');
}

export function today(): string {
  return dayjs().format(DATE_FMT);
}

/** Friendly row date: Today / Yesterday / "14 Sep 2025". */
export function formatTxDate(date: string): string {
  const d = dayjs(date);
  if (d.isToday()) return 'Today';
  if (d.isYesterday()) return 'Yesterday';
  return d.format('DD MMM YYYY');
}

export function formatLongDate(date: string): string {
  return dayjs(date).format('DD MMMM YYYY');
}

export function formatMonthLabel(monthKey: string): string {
  return dayjs(monthKey + '-01').format('MMMM YYYY');
}

/**
 * Percentage change from `previous` to `current`.
 * Returns null when there's no baseline (previous = 0) to avoid infinities.
 */
export function percentChange(current: number, previous: number): number | null {
  if (previous === 0) return current === 0 ? 0 : null;
  return ((current - previous) / Math.abs(previous)) * 100;
}

export { dayjs };
