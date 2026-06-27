import { transactionsRepo, type CategoryTotal, type TxType } from '@/db';
import { dayjs, Period, periodRange } from './date';

export type SeriesPoint = { value: number; label: string; labelFull: string };

export type SpendingSeries = {
  points: SeriesPoint[];
  total: number;
};

/**
 * Build a zero-filled, labeled time series for the line chart, scoped to a period.
 * - week  -> 7 daily points (weekday initials)
 * - month -> one point per day (numeric labels, thinned)
 * - year  -> 12 monthly points (month initials)
 */
export async function fetchSpendingSeries(
  period: Period,
  type: TxType = 'expense',
  accountId?: number,
): Promise<SpendingSeries> {
  const { start, end } = periodRange(period);
  const groupFormat = period === 'year' ? '%Y-%m' : '%Y-%m-%d';
  const rows = await transactionsRepo.series(start, end, groupFormat, type, accountId);
  const byBucket = new Map(rows.map((r) => [r.bucket, r.total]));

  const points: SeriesPoint[] = [];
  let total = 0;

  if (period === 'year') {
    const base = dayjs(start);
    for (let m = 0; m < 12; m++) {
      const d = base.add(m, 'month');
      const key = d.format('YYYY-MM');
      const value = byBucket.get(key) ?? 0;
      total += value;
      points.push({
        value,
        label: m % 2 === 0 ? d.format('MMM') : '',
        labelFull: d.format('MMM YYYY'),
      });
    }
  } else if (period === 'week') {
    const base = dayjs(start);
    for (let i = 0; i < 7; i++) {
      const d = base.add(i, 'day');
      const key = d.format('YYYY-MM-DD');
      const value = byBucket.get(key) ?? 0;
      total += value;
      points.push({ value, label: d.format('dd')[0], labelFull: d.format('ddd, DD MMM') });
    }
  } else {
    const base = dayjs(start);
    const days = base.daysInMonth();
    const step = Math.ceil(days / 6);
    for (let i = 0; i < days; i++) {
      const d = base.add(i, 'day');
      const key = d.format('YYYY-MM-DD');
      const value = byBucket.get(key) ?? 0;
      total += value;
      points.push({
        value,
        label: i % step === 0 ? d.format('D') : '',
        labelFull: d.format('DD MMM'),
      });
    }
  }

  return { points, total };
}

export type CategoryBreakdown = {
  slices: CategoryTotal[];
  total: number;
};

/** Spending-by-category totals (expense) for the donut + top-spending list. */
export async function fetchCategoryBreakdown(
  period: Period,
  type: TxType = 'expense',
  accountId?: number,
): Promise<CategoryBreakdown> {
  const { start, end } = periodRange(period);
  const slices = await transactionsRepo.byCategory(start, end, type, accountId);
  const total = slices.reduce((sum, s) => sum + s.total, 0);
  return { slices, total };
}
