import { getEatDayBounds } from "../../lib/eat.js";
import { prisma } from "../../lib/prisma.js";
import {
  assertDailyClaimCountAllowed,
  assertDailyPostCountAllowed,
  assertItemClaimNotBlockedByRejections,
} from "./limits.rules.js";

/**
 * Enforces FR-AB-03: at most 10 lost reports + found items combined in one EAT day.
 */
export async function assertWithinDailyPostLimit(userId, now = new Date()) {
  const { startUtc, endUtc } = getEatDayBounds(now);

  const [lostCount, foundCount] = await Promise.all([
    prisma.lostReport.count({
      where: {
        ownerId: userId,
        createdAt: { gte: startUtc, lt: endUtc },
      },
    }),
    prisma.foundItem.count({
      where: {
        finderId: userId,
        createdAt: { gte: startUtc, lt: endUtc },
      },
    }),
  ]);

  assertDailyPostCountAllowed(lostCount + foundCount, endUtc);
}

/**
 * Enforces FR-AB-01 / BR-07: at most 3 claims submitted in one EAT day.
 */
export async function assertWithinDailyClaimLimit(userId, now = new Date()) {
  const { startUtc, endUtc } = getEatDayBounds(now);

  const claimsToday = await prisma.claim.count({
    where: {
      claimantId: userId,
      createdAt: { gte: startUtc, lt: endUtc },
    },
  });

  assertDailyClaimCountAllowed(claimsToday, endUtc);
}

/**
 * Enforces M1-12 / FR-AB-02 / BR-07: after 3 rejected claims on the same item,
 * the same user can no longer claim that item.
 */
export async function assertCanClaimFoundItem(userId, foundItemId) {
  const rejectedCount = await prisma.claim.count({
    where: {
      claimantId: userId,
      foundItemId,
      status: "REJECTED",
    },
  });

  assertItemClaimNotBlockedByRejections(rejectedCount);
}
