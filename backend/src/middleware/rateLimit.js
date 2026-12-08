import { assertWithinDailyPostLimit } from "../modules/limits/limits.service.js";

/**
 * Express middleware enforcing the combined daily posting limit (M1-09 / FR-AB-03)
 * on lost report and found item creation routes.
 */
export async function enforceDailyPostLimit(req, _res, next) {
  await assertWithinDailyPostLimit(req.user.id);
  return next();
}
