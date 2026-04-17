/**
 * Display-only: formats a calendar day as DD-MM-YYYY (e.g. 11-04-2026).
 * Accepts Date, ISO string (with or without time), or YYYY-MM-DD.
 */
export function formatDisplayDateDdMmYyyy(input) {
  if (input == null || input === '') return '';
  let d;
  if (input instanceof Date) {
    d = input;
  } else if (typeof input === 'string') {
    const ymd = input.includes('T') ? input.split('T')[0] : input;
    const parts = ymd.split('-');
    if (parts.length === 3) {
      const y = Number.parseInt(parts[0], 10);
      const m = Number.parseInt(parts[1], 10);
      const day = Number.parseInt(parts[2], 10);
      if (!Number.isNaN(y) && !Number.isNaN(m) && !Number.isNaN(day)) {
        d = new Date(y, m - 1, day);
      }
    }
    if (!d || Number.isNaN(d.getTime())) {
      d = new Date(input);
    }
  } else {
    return '';
  }
  if (!d || Number.isNaN(d.getTime())) return '';
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
}

/** First and last day of a month as "DD-MM-YYYY – DD-MM-YYYY" (calendar header). */
export function formatMonthRangeDdMmYyyy(year, monthIndex) {
  const first = new Date(year, monthIndex, 1);
  const last = new Date(year, monthIndex + 1, 0);
  return `${formatDisplayDateDdMmYyyy(first)} – ${formatDisplayDateDdMmYyyy(last)}`;
}
