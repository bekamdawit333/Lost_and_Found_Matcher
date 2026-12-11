// Date handling: East Africa Time (UTC+3).

const EAT_OFFSET_MS = 3 * 60 * 60 * 1000;

export function todayEat(now = new Date()) {
  return new Date(now.getTime() + EAT_OFFSET_MS).toISOString().slice(0, 10);
}

export function toDay(value) {
  if (value instanceof Date) return todayEat(value);
  return String(value).slice(0, 10);
}

export function parseDay(s) {
  if (typeof s !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;

  const [y, m, d] = s.split("-").map(Number);
  const t = Date.UTC(y, m - 1, d);
  const dt = new Date(t);

  if (
    dt.getUTCFullYear() !== y ||
    dt.getUTCMonth() !== m - 1 ||
    dt.getUTCDate() !== d
  ) return null;

  return t;
}

export const isValidDay = (s) => parseDay(s) !== null;

export const daysBetween = (from, to) =>
  Math.round((parseDay(toDay(to)) - parseDay(toDay(from))) / 86400000);

export const addDays = (s, n) =>
  new Date(parseDay(s) + n * 86400000).toISOString().slice(0, 10);
