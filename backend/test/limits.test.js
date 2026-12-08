import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { formatEatDateTime, getEatDayBounds } from "../src/lib/eat.js";
import { AppError } from "../src/lib/errors.js";
import {
  assertDailyClaimCountAllowed,
  assertDailyPostCountAllowed,
  assertItemClaimNotBlockedByRejections,
  DAILY_CLAIM_LIMIT,
  DAILY_POST_LIMIT,
  MAX_REJECTED_CLAIMS_PER_ITEM,
} from "../src/modules/limits/limits.rules.js";

describe("M1-09, M1-11, M1-12 & M1-13 EAT limits and retry guidance", () => {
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

  it("allows up to 10 combined posts per day and tells the user when to retry (M1-09, M1-13)", () => {
    const retryAt = new Date("2026-12-09T21:00:00.000Z"); // 2026-12-10 00:00:00 EAT

    assert.doesNotThrow(() => assertDailyPostCountAllowed(0, retryAt));
    assert.doesNotThrow(() => assertDailyPostCountAllowed(DAILY_POST_LIMIT - 1, retryAt));

    assert.throws(
      () => assertDailyPostCountAllowed(DAILY_POST_LIMIT, retryAt),
      (err) =>
        err instanceof AppError &&
        err.statusCode === 429 &&
        err.code === "DAILY_POST_LIMIT_REACHED" &&
        err.message.includes(formatEatDateTime(retryAt)) &&
        err.toJSON().error.retryAt === retryAt.toISOString(),
    );
  });

  it("allows up to 3 claims per EAT day and tells the user when to retry (M1-11, M1-13)", () => {
    const retryAt = new Date("2026-12-09T21:00:00.000Z");

    assert.doesNotThrow(() => assertDailyClaimCountAllowed(0, retryAt));
    assert.doesNotThrow(() => assertDailyClaimCountAllowed(DAILY_CLAIM_LIMIT - 1, retryAt));

    assert.throws(
      () => assertDailyClaimCountAllowed(DAILY_CLAIM_LIMIT, retryAt),
      (err) =>
        err instanceof AppError &&
        err.statusCode === 429 &&
        err.code === "DAILY_CLAIM_LIMIT_REACHED" &&
        err.message.includes(formatEatDateTime(retryAt)) &&
        err.toJSON().error.retryAt === retryAt.toISOString(),
    );
  });

  it("blocks claiming an item after 3 rejected claims on that item (M1-12)", () => {
    assert.doesNotThrow(() => assertItemClaimNotBlockedByRejections(0));
    assert.doesNotThrow(() => assertItemClaimNotBlockedByRejections(MAX_REJECTED_CLAIMS_PER_ITEM - 1));

    assert.throws(
      () => assertItemClaimNotBlockedByRejections(MAX_REJECTED_CLAIMS_PER_ITEM),
      (err) =>
        err instanceof AppError &&
        err.statusCode === 403 &&
        err.code === "CLAIM_ITEM_BLOCKED",
    );
  });
});
