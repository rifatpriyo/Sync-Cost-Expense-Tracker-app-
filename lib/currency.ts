/** Currency catalog + formatting helpers. Default is BDT (৳). */

export type Currency = { code: string; symbol: string; name: string };

export const CURRENCIES: Currency[] = [
  { code: 'BDT', symbol: '৳', name: 'Bangladeshi Taka' },
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
  { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar' },
  { code: 'AED', symbol: 'د.إ', name: 'UAE Dirham' },
  { code: 'SAR', symbol: '﷼', name: 'Saudi Riyal' },
];

export function symbolFor(code: string): string {
  return CURRENCIES.find((c) => c.code === code)?.symbol ?? code;
}

/** Group an integer string with thousands separators. */
function group(intPart: string): string {
  return intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export type FormatOptions = {
  /** Show 2 decimal places. Default true. */
  decimals?: boolean;
  /** Prefix a +/- sign based on value. Default false. */
  signed?: boolean;
  /** Render symbol. Default true. */
  symbol?: boolean;
};

/**
 * Format a numeric amount for display, e.g. `৳5,480.00` or `-৳145.00`.
 */
export function formatCurrency(
  amount: number,
  currencyCode = 'BDT',
  opts: FormatOptions = {},
): string {
  const { decimals = true, signed = false, symbol = true } = opts;
  const sym = symbol ? symbolFor(currencyCode) : '';
  const abs = Math.abs(amount);
  const fixed = decimals ? abs.toFixed(2) : String(Math.round(abs));
  const [intPart, decPart] = fixed.split('.');
  const body = decPart ? `${group(intPart)}.${decPart}` : group(intPart);
  const sign = amount < 0 ? '-' : signed ? '+' : '';
  return `${sign}${sym}${body}`;
}

/** Compact format for axis labels, e.g. 12.5k, 1.2M. */
export function formatCompact(amount: number, currencyCode?: string): string {
  const sym = currencyCode ? symbolFor(currencyCode) : '';
  const abs = Math.abs(amount);
  let out: string;
  if (abs >= 1_000_000) out = `${(abs / 1_000_000).toFixed(1)}M`;
  else if (abs >= 1_000) out = `${(abs / 1_000).toFixed(abs >= 10_000 ? 0 : 1)}k`;
  else out = String(Math.round(abs));
  return `${amount < 0 ? '-' : ''}${sym}${out}`;
}
