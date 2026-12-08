import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  computeFailedLoginUpdate,
  isAccountLocked,
  LOCKOUT_DURATION_MINUTES,
  MAX_FAILED_LOGIN_ATTEMPTS,
} from "../src/modules/auth/lockout.js";

describe("M1-06 account lockout rules", () => {
  it("increments failedLoginCount without locking for attempts 1 through 4", () => {
    const now = new Date("2026-12-08T10:00:00.000Z");
    let state = { failedLoginCount: 0, lockedUntil: null };

    for (let attempt = 1; attempt < MAX_FAILED_LOGIN_ATTEMPTS; attempt += 1) {
      state = computeFailedLoginUpdate(state, now);
      assert.equal(state.failedLoginCount, attempt);
      assert.equal(state.lockedUntil, null);
      assert.equal(state.isNowLocked, false);
    }
  });

  it("locks the account for 15 minutes on the 5th consecutive failed attempt", () => {
    const now = new Date("2026-12-08T10:00:00.000Z");
    const result = computeFailedLoginUpdate({ failedLoginCount: 4, lockedUntil: null }, now);

    assert.equal(result.failedLoginCount, 5);
    assert.equal(result.isNowLocked, true);
    assert.equal(
      result.lockedUntil.getTime(),
      now.getTime() + LOCKOUT_DURATION_MINUTES * 60 * 1000,
    );
    assert.equal(isAccountLocked(result.lockedUntil, now), true);
  });

  it("unlocks after 15 minutes and restarts the failed count at 1", () => {
    const lockedAt = new Date("2026-12-08T10:00:00.000Z");
    const lockedUntil = new Date(lockedAt.getTime() + LOCKOUT_DURATION_MINUTES * 60 * 1000);
    const afterExpiry = new Date(lockedUntil.getTime() + 1000);

    assert.equal(isAccountLocked(lockedUntil, afterExpiry), false);

    const next = computeFailedLoginUpdate({ failedLoginCount: 5, lockedUntil }, afterExpiry);
    assert.equal(next.failedLoginCount, 1);
    assert.equal(next.lockedUntil, null);
    assert.equal(next.isNowLocked, false);
  });
});
