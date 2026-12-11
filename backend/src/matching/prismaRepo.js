import { prisma } from "../lib/prisma.js";
import { toDay } from "../common/dates.js";

function databaseDate(day) {
  return new Date(`${toDay(day)}T00:00:00.000Z`);
}

function mapLostReport(report) {
  if (!report) return null;

  return {
    ...report,
    dateLost: toDay(report.dateLost),
  };
}

function mapFoundItem(item) {
  return {
    ...item,
    dateFound: toDay(item.dateFound),
  };
}

export function createPrismaRepo(db = prisma) {
  return {
    // Retrieve one lost report using its ID.
    async getLostReport(id) {
      const report = await db.lostReport.findUnique({
        where: { id },
      });

      return mapLostReport(report);
    },

    // Find available found items that could match a lost report.
    async findMatchCandidates({
      categoryId,
      foundOnOrAfter,
      excludeFinderId,
    }) {
      const items = await db.foundItem.findMany({
        where: {
          status: "AVAILABLE",
          categoryId,
          dateFound: {
            gte: databaseDate(foundOnOrAfter),
          },
          finderId: {
            not: excludeFinderId,
          },
        },
        orderBy: [
          { dateFound: "desc" },
          { id: "desc" },
        ],
      });

      return items.map(mapFoundItem);
    },

    // Search available found items using filters and keywords.
    async searchFound(filters, { limit, offset }) {
      const where = {
        status: "AVAILABLE",
      };

      if (filters.categoryId !== undefined) {
        where.categoryId = filters.categoryId;
      }

      if (filters.locationId !== undefined) {
        where.locationId = filters.locationId;
      }

      if (filters.from || filters.to) {
        where.dateFound = {};

        if (filters.from) {
          where.dateFound.gte = databaseDate(filters.from);
        }

        if (filters.to) {
          where.dateFound.lte = databaseDate(filters.to);
        }
      }

      // Every keyword must appear in either title or description.
      if (filters.keywords.length > 0) {
        where.AND = filters.keywords.map((keyword) => ({
          OR: [
            {
              title: {
                contains: keyword,
                mode: "insensitive",
              },
            },
            {
              description: {
                contains: keyword,
                mode: "insensitive",
              },
            },
          ],
        }));
      }

      const [items, total] = await Promise.all([
        db.foundItem.findMany({
          where,
          skip: offset,
          take: limit,
          orderBy: [
            { dateFound: "desc" },
            { id: "desc" },
          ],
        }),

        db.foundItem.count({ where }),
      ]);

      return {
        rows: items.map(mapFoundItem),
        total,
      };
    },
  };
}
