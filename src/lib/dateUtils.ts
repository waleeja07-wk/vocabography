/** Returns today's date as an ISO date string (yyyy-mm-dd) in local time. */
export function todayISODate(): string {
  return toISODate(new Date());
}

/** Converts a Date to an ISO date string (yyyy-mm-dd) in local time. */
export function toISODate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** Adds a number of days to an ISO date string and returns a new ISO date string. */
export function addDays(isoDate: string, days: number): string {
  const [year, month, day] = isoDate.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() + days);
  return toISODate(date);
}

/** Returns the number of whole days between two ISO date strings (b - a). */
export function daysBetween(a: string, b: string): number {
  const [ay, am, ad] = a.split('-').map(Number);
  const [by, bm, bd] = b.split('-').map(Number);
  const dateA = new Date(ay, am - 1, ad);
  const dateB = new Date(by, bm - 1, bd);
  const msPerDay = 1000 * 60 * 60 * 24;
  return Math.round((dateB.getTime() - dateA.getTime()) / msPerDay);
}

/** True if the given ISO date string is today or earlier. */
export function isDueOrPast(isoDate: string): boolean {
  return isoDate <= todayISODate();
}
