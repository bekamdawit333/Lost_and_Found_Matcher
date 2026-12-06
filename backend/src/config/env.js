import "dotenv/config";

const DEFAULT_PORT = 3000;
const DEFAULT_SESSION_TTL_MINUTES = 30;
const DEFAULT_SESSION_MAX_RENEWAL_DAYS = 7;

function parsePositiveInt(value, fallback, name) {
  if (value === undefined || value === "") {
    return fallback;
  }
  const parsed = Number.parseInt(value, 10);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new Error(`${name} must be a positive integer`);
  }
  return parsed;
}

export const env = {
  port: parsePositiveInt(process.env.PORT, DEFAULT_PORT, "PORT"),
  databaseUrl: process.env.DATABASE_URL ?? "",
  sessionTtlMinutes: parsePositiveInt(
    process.env.SESSION_TTL_MINUTES,
    DEFAULT_SESSION_TTL_MINUTES,
    "SESSION_TTL_MINUTES",
  ),
  sessionMaxRenewalDays: DEFAULT_SESSION_MAX_RENEWAL_DAYS,
};
