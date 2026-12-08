import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { AppError } from "../src/lib/errors.js";
import { getEatDayBounds } from "../src/lib/eat.js";
import {
  assertDailyClaimCountAllowed,
  assertDailyPostCountAllowed,
  DAILY_CLAIM_LIMIT,
  DAILY_POST_LIMIT,
} from "../src/modules/limits/limits.rules.js";

describe("M1-09 East Africa Time & daily posting limit", () => {
  it("computes EAT day bounds across UTC midnight boundary (21:00 UTC = 00:00 EAT)", () => {
    const beforeEatMidnight = new Date("2026-12-08T20:59:59.000Z"); // 23:59:59 EAT on Dec 8
    const boundsBefore = getEatDayBounds(beforeEatMidnight);
    assert.equal(boundsBefore.startUtc.toISOString(), "2026-12-07T21:00:00.000Z");
    assert.equal(boundsBefore.endUtc.toISOString(), "2026-12-08T21:00:00.000Z");

    const afterEatMidnight = new Date("2026-12-08T21:00:00.000Z"); // 00:00:00 EAT on Dec 9
    const boundsAfter = getEatDayBounds(afterEatMidnight);
    assert.equal(boundsAfter.startUtc.toISOString(), "2026-12-08T21:00:00.000Z");
    assert.equal(boundsAfter.endUtc.toISOString(), "2026-12-09T21:00:00.000Z");
  });

  it("allows up to 10 combined posts per day and refuses the 11th", () => {
    const retryAt = new Date("2026-12-09T21:00:00.000Z");

    assert.doesNotThrow(() => assertDailyPostCountAllowed(0, retryAt));
    assert.doesNotThrow(() => assertDailyPostCountAllowed(DAILY_POST_LIMIT - 1, retryAt));

    assert.throws(
      () => assertDailyPostCountAllowed(DAILY_POST_LIMIT, retryAt),
      (err) =>
        err instanceof AppError &&
        err.statusCode === 429 &&
        err.code === "DAILY_POST_LIMIT_REACHED" &&
        err.message.includes(retryAt.toISOString()),
    );
  });

  it("allows up to 3 claims per EAT day and refuses the 4th (M1-11)", () => {
    const retryAt = new Date("2026-12-09T21:00:00.000Z");

    assert.doesNotThrow(() => assertDailyClaimCountAllowed(0, retryAt));
    assert.doesNotThrow(() => assertDailyClaimCountAllowed(DAILY_CLAIM_LIMIT - 1, retryAt));

    assert.throws(
      () => assertDailyClaimCountAllowed(DAILY_CLAIM_LIMIT, retryAt),
      (err) =>
        err instanceof AppError &&
        err.statusCode === 429 &&
        err.code === "DAILY_CLAIM_LIMIT_REACHED" &&
        err.message.includes(retryAt.toISOString()),
    );
  });
});
