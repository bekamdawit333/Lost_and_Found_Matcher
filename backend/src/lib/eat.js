const EAT_OFFSET_HOURS = 3;
const EAT_OFFSET_MS = EAT_OFFSET_HOURS * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Returns the UTC start and end instants for the East Africa Time (UTC+3)
 * calendar day containing `now` (BR-10, NFR-11).
 */
export function getEatDayBounds(now = new Date()) {
  const shifted = new Date(now.getTime() + EAT_OFFSET_MS);
  const startUtcMs =
    Date.UTC(shifted.getUTCFullYear(), shifted.getUTCMonth(), shifted.getUTCDate()) -
    EAT_OFFSET_MS;
  const endUtcMs = startUtcMs + DAY_MS;

  return {
    startUtc: new Date(startUtcMs),
    endUtc: new Date(endUtcMs),
  };
}
