
import {
  conflictError,
  notFoundError,
} from "../../lib/errors.js";
import { assertOwnerOrAdmin } from "../../middleware/authorize.js";
import { prisma } from "../../lib/prisma.js";

const reportSelect = {
  id: true,
  ownerId: true,
  title: true,
  description: true,
  categoryId: true,
  locationId: true,
  dateLost: true,
  distinguishingMarks: true,
  status: true,
  renewCount: true,
  createdAt: true,
  updatedAt: true,
  category: {
    select: { id: true, name: true },
  },
  location: {
    select: { id: true, name: true },
  },
};

async function checkActiveLookups(categoryId, locationId) {
  if (categoryId !== undefined) {
    const category = await prisma.category.findUnique({
      where: { id: categoryId },
      select: { isActive: true },
    });

    if (!category || !category.isActive) {
      throw notFoundError("Active category not found", "CATEGORY_NOT_FOUND");
    }
  }

  if (locationId !== undefined) {
    const location = await prisma.location.findUnique({
      where: { id: locationId },
      select: { isActive: true },
    });

    if (!location || !location.isActive) {
      throw notFoundError("Active campus location not found", "LOCATION_NOT_FOUND");
    }
  }
}

async function getReportOrFail(id) {
  const report = await prisma.lostReport.findUnique({
    where: { id },
  });

  if (!report || report.removedAt !== null) {
    throw notFoundError("Lost report not found", "LOST_REPORT_NOT_FOUND");
  }

  return report;
}

export async function createLostReport(ownerId, data) {
  await checkActiveLookups(data.categoryId, data.locationId);

  return prisma.lostReport.create({
    data: {
      ...data,
      ownerId,
    },
    select: reportSelect,
  });
}

export async function listLostReports(user) {
  return prisma.lostReport.findMany({
    where: {
      removedAt: null,
      ...(user.role === "ADMIN" ? {} : { ownerId: user.id }),
    },
    orderBy: { createdAt: "desc" },
    select: reportSelect,
  });
}

export async function getLostReport(id, user) {
  const report = await getReportOrFail(id);
  assertOwnerOrAdmin(user, report.ownerId);
  return prisma.lostReport.findUnique({
    where: { id },
    select: reportSelect,
  });
}

export async function updateLostReport(id, user, data) {
  const report = await getReportOrFail(id);
  assertOwnerOrAdmin(user, report.ownerId);

  if (report.status !== "OPEN") {
    throw conflictError(
      "Only open lost reports can be edited",
      null,
      "REPORT_NOT_OPEN",
    );
  }

  await checkActiveLookups(data.categoryId, data.locationId);

  return prisma.lostReport.update({
    where: { id },
    data,
    select: reportSelect,
  });
}

export async function closeLostReport(id, user) {
  const report = await getReportOrFail(id);
  assertOwnerOrAdmin(user, report.ownerId);

  if (report.status !== "OPEN") {
    throw conflictError(
      "Only open lost reports can be closed",
      null,
      "REPORT_NOT_OPEN",
    );
  }

  return prisma.lostReport.update({
    where: { id },
    data: { status: "CLOSED" },
    select: reportSelect,
  });
}
