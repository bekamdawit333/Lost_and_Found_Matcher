import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { formatEatDateTime, getEatDayBounds } from "../src/lib/eat.js";
import { AppError, forbiddenError, tooManyRequestsError } from "../src/lib/errors.js";
import { generateSessionToken, hashSessionToken } from "../src/lib/tokens.js";
import { requireAdmin } from "../src/middleware/authorize.js";
import { errorHandler } from "../src/middleware/errorHandler.js";
import { computeFailedLoginUpdate, isAccountLocked } from "../src/modules/auth/lockout.js";
import {
  assertDailyClaimCountAllowed,
  assertDailyPostCountAllowed,
  assertItemClaimNotBlockedByRejections,
} from "../src/modules/limits/limits.rules.js";

function createMockRes() {
  const headers = {};
  return {
    statusCode: 200,
    body: null,
    headers,
    set(name, value) {
      headers[name] = value;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
}

describe("M1-14 Member 1 acceptance checks (SRS 8.1 & limits)", () => {
  it("generates opaque tokens whose SHA-256 hashes are deterministic and distinct from raw tokens", () => {
    const tokenA = generateSessionToken();
    const tokenB = generateSessionToken();
    assert.notEqual(tokenA, tokenB);
    assert.equal(hashSessionToken(tokenA), hashSessionToken(tokenA));
    assert.notEqual(hashSessionToken(tokenA), tokenA);
  });

  it("refuses non-administrators on every administrator operation (SRS 8.1)", async () => {
    const err = await new Promise((resolve) => {
      requireAdmin({ user: { id: 10, role: "USER" } }, {}, (e) => resolve(e ?? null));
    });
    assert.ok(err instanceof AppError);
    assert.equal(err.statusCode, 403);
    assert.equal(err.code, "FORBIDDEN");
  });

  it("locks an account for 15 minutes after 5 consecutive failed sign-in attempts (SRS 8.1)", () => {
    const now = new Date("2026-12-08T12:00:00.000Z");
    let state = { failedLoginCount: 0, lockedUntil: null };
    for (let i = 0; i < 4; i += 1) {
      state = computeFailedLoginUpdate(state, now);
      assert.equal(state.isNowLocked, false);
    }
    state = computeFailedLoginUpdate(state, now);
    assert.equal(state.isNowLocked, true);
    assert.equal(isAccountLocked(state.lockedUntil, now), true);
    assert.equal(isAccountLocked(state.lockedUntil, new Date(now.getTime() + 15 * 60 * 1000)), false);
  });

  it("formats standard errors with code, message, retryAt, and Retry-After header (NFR-07, FR-AB-05)", () => {
    const retryAt = new Date(Date.now() + 60_000);
    const err = tooManyRequestsError(
      `Daily claim limit reached. Try again after ${formatEatDateTime(retryAt)}`,
      "DAILY_CLAIM_LIMIT_REACHED",
      retryAt,
    );
    const res = createMockRes();

    errorHandler(err, {}, res, () => {});

    assert.equal(res.statusCode, 429);
    assert.equal(res.body.error.code, "DAILY_CLAIM_LIMIT_REACHED");
    assert.equal(res.body.error.retryAt, retryAt.toISOString());
    assert.ok(Number(res.headers["Retry-After"]) >= 1);
  });

  it("enforces daily post limit, daily claim limit, and 3-rejection per-item block", () => {
    const { endUtc } = getEatDayBounds(new Date("2026-12-08T12:00:00.000Z"));
    assert.throws(() => assertDailyPostCountAllowed(10, endUtc));
    assert.throws(() => assertDailyClaimCountAllowed(3, endUtc));
    assert.throws(() => assertItemClaimNotBlockedByRejections(3));

    const lockErr = forbiddenError("Account locked", "ACCOUNT_LOCKED", endUtc);
    assert.equal(lockErr.toJSON().error.retryAt, endUtc.toISOString());
  });
});
