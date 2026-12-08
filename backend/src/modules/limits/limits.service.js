import { getEatDayBounds } from "../../lib/eat.js";
import { prisma } from "../../lib/prisma.js";
import { assertDailyPostCountAllowed } from "./limits.rules.js";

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
