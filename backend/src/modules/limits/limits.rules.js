import { tooManyRequestsError } from "../../lib/errors.js";

export const DAILY_POST_LIMIT = 10;
export const DAILY_CLAIM_LIMIT = 3;

/**
 * Checks whether the combined lost reports + found items posted today (EAT)
 * has reached the daily limit of 10 (FR-AB-03).
 */
export function assertDailyPostCountAllowed(totalPostsToday, retryAfterDate) {
  if (totalPostsToday >= DAILY_POST_LIMIT) {
    throw tooManyRequestsError(
      `Daily posting limit of ${DAILY_POST_LIMIT} lost reports and found items reached. Try again after ${retryAfterDate.toISOString()}`,
      "DAILY_POST_LIMIT_REACHED",
    );
  }
}

/**
 * Checks whether the claims submitted today (EAT) have reached the daily limit of 3
 * (FR-AB-01, BR-07).
 */
export function assertDailyClaimCountAllowed(claimsToday, retryAfterDate) {
  if (claimsToday >= DAILY_CLAIM_LIMIT) {
    throw tooManyRequestsError(
      `Daily claim limit of ${DAILY_CLAIM_LIMIT} claims reached. Try again after ${retryAfterDate.toISOString()}`,
      "DAILY_CLAIM_LIMIT_REACHED",
    );
  }
}
