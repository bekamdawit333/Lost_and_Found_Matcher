import { validationError } from "../lib/errors.js";
import {
  assertCanClaimFoundItem,
  assertWithinDailyClaimLimit,
  assertWithinDailyPostLimit,
} from "../modules/limits/limits.service.js";

/**
 * Express middleware enforcing the combined daily posting limit (M1-09 / FR-AB-03)
 * on lost report and found item creation routes.
 */
export async function enforceDailyPostLimit(req, _res, next) {
  await assertWithinDailyPostLimit(req.user.id);
  return next();
}

/**
 * Express middleware enforcing the daily claim limit (M1-11 / FR-AB-01, BR-07)
 * on claim submission routes.
 */
export async function enforceDailyClaimLimit(req, _res, next) {
  await assertWithinDailyClaimLimit(req.user.id);
  return next();
}

/**
 * Express middleware enforcing the 3-rejection per-item block (M1-12 / FR-AB-02, BR-07).
 * Reads foundItemId from params (`:foundItemId` or `:id`) or request body.
 */
export async function enforceItemRejectionBlock(req, _res, next) {
  const rawId = req.params?.foundItemId ?? req.params?.id ?? req.body?.foundItemId;
  const foundItemId = Number.parseInt(String(rawId ?? ""), 10);

  if (!Number.isInteger(foundItemId) || foundItemId <= 0) {
    return next(validationError("Found item id must be a positive integer", "foundItemId"));
  }

  await assertCanClaimFoundItem(req.user.id, foundItemId);
  return next();
}
