import {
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
