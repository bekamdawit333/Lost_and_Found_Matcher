import { formatEatDateTime } from "../../lib/eat.js";
import { forbiddenError, tooManyRequestsError } from "../../lib/errors.js";

export const DAILY_POST_LIMIT = 10;
export const DAILY_CLAIM_LIMIT = 3;
export const MAX_REJECTED_CLAIMS_PER_ITEM = 3;

/**
 * Checks whether the combined lost reports + found items posted today (EAT)
 * has reached the daily limit of 10 (FR-AB-03, FR-AB-05).
 */
export function assertDailyPostCountAllowed(totalPostsToday, retryAfterDate) {
  if (totalPostsToday >= DAILY_POST_LIMIT) {
    throw tooManyRequestsError(
      `Daily posting limit of ${DAILY_POST_LIMIT} lost reports and found items reached. Try again after ${formatEatDateTime(retryAfterDate)}`,
      "DAILY_POST_LIMIT_REACHED",
      retryAfterDate,
    );
  }
}

/**
 * Checks whether the claims submitted today (EAT) have reached the daily limit of 3
 * (FR-AB-01, BR-07, FR-AB-05).
 */
export function assertDailyClaimCountAllowed(claimsToday, retryAfterDate) {
  if (claimsToday >= DAILY_CLAIM_LIMIT) {
    throw tooManyRequestsError(
      `Daily claim limit of ${DAILY_CLAIM_LIMIT} claims reached. Try again after ${formatEatDateTime(retryAfterDate)}`,
      "DAILY_CLAIM_LIMIT_REACHED",
      retryAfterDate,
    );
  }
}

/**
 * Blocks a user from claiming a found item after 3 rejected claims on that same item
 * (M1-12 / FR-AB-02, BR-07).
 */
export function assertItemClaimNotBlockedByRejections(rejectedCount) {
  if (rejectedCount >= MAX_REJECTED_CLAIMS_PER_ITEM) {
    throw forbiddenError(
      `You have reached the maximum of ${MAX_REJECTED_CLAIMS_PER_ITEM} rejected claims for this item and can no longer claim it`,
      "CLAIM_ITEM_BLOCKED",
    );
  }
}
