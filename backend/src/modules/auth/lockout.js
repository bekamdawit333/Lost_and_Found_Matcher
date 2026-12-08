export const MAX_FAILED_LOGIN_ATTEMPTS = 5;
export const LOCKOUT_DURATION_MINUTES = 15;
const LOCKOUT_DURATION_MS = LOCKOUT_DURATION_MINUTES * 60 * 1000;

/**
 * Returns true when an account is currently within an active lockout window.
 */
export function isAccountLocked(lockedUntil, now = new Date()) {
  return Boolean(lockedUntil && lockedUntil.getTime() > now.getTime());
}

/**
 * Computes the next failedLoginCount and lockedUntil after a wrong password.
 * If an earlier lockout already expired, the counter restarts at 1.
 */
export function computeFailedLoginUpdate(user, now = new Date()) {
  const lockExpired = Boolean(user.lockedUntil && user.lockedUntil.getTime() <= now.getTime());
  const baseCount = lockExpired ? 0 : user.failedLoginCount;
  const failedLoginCount = baseCount + 1;
  const shouldLock = failedLoginCount >= MAX_FAILED_LOGIN_ATTEMPTS;

  return {
    failedLoginCount,
    lockedUntil: shouldLock ? new Date(now.getTime() + LOCKOUT_DURATION_MS) : null,
    isNowLocked: shouldLock,
  };
}
