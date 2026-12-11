
import { conflictError, notFoundError } from "../../lib/errors.js";
import { prisma } from "../../lib/prisma.js";

function normalizeName(name) {
  return name.trim().replace(/\s+/g, " ").toLowerCase();
}

export async function createLocation(name) {
  const cleanName = name.trim().replace(/\s+/g, " ");
  const nameKey = normalizeName(cleanName);

  const existing = await prisma.location.findUnique({
    where: { nameKey },
  });

  if (existing) {
    throw conflictError(
      "A location with this name already exists",
      null,
      "LOCATION_EXISTS",
    );
  }

  return prisma.location.create({
    data: { name: cleanName, nameKey },
    select: {
      id: true,
      name: true,
      isActive: true,
      createdAt: true,
    },
  });
}

export async function listLocations(includeInactive = false) {
  return prisma.location.findMany({
    where: includeInactive ? {} : { isActive: true },
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      isActive: true,
      createdAt: true,
    },
  });
}

export async function updateLocation(id, data) {
  const location = await prisma.location.findUnique({
    where: { id },
  });

  if (!location) {
    throw notFoundError("Location not found", "LOCATION_NOT_FOUND");
  }

  if (data.name !== undefined) {
    const cleanName = data.name.trim().replace(/\s+/g, " ");
    const nameKey = normalizeName(cleanName);

    const existing = await prisma.location.findUnique({
      where: { nameKey },
    });

    if (existing && existing.id !== id) {
      throw conflictError(
        "A location with this name already exists",
        null,
        "LOCATION_EXISTS",
      );
    }

    data = { ...data, name: cleanName, nameKey };
  }

  return prisma.location.update({
    where: { id },
    data,
    select: {
      id: true,
      name: true,
      isActive: true,
      createdAt: true,
    },
  });
}
