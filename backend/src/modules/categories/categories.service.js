
import { conflictError, notFoundError } from "../../lib/errors.js";
import { prisma } from "../../lib/prisma.js";

function normalizeName(name) {
  return name.trim().replace(/\s+/g, " ").toLowerCase();
}

export async function createCategory(name) {
  const cleanName = name.trim().replace(/\s+/g, " ");

  const existing = await prisma.category.findUnique({
    where: { nameKey: normalizeName(cleanName) },
  });

  if (existing) {
    throw conflictError("A category with this name already exists", null, "CATEGORY_EXISTS");
  }

  return prisma.category.create({
    data: {
      name: cleanName,
      nameKey: normalizeName(cleanName),
    },
    select: {
      id: true,
      name: true,
      isActive: true,
      createdAt: true,
    },
  });
}

export async function listCategories(includeInactive = false) {
  return prisma.category.findMany({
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

export async function updateCategory(id, data) {
  const category = await prisma.category.findUnique({
    where: { id },
  });

  if (!category) {
    throw notFoundError("Category not found", "CATEGORY_NOT_FOUND");
  }

  if (data.name !== undefined) {
    const cleanName = data.name.trim().replace(/\s+/g, " ");
    const nameKey = normalizeName(cleanName);

    const existing = await prisma.category.findUnique({
      where: { nameKey },
    });

    if (existing && existing.id !== id) {
      throw conflictError("A category with this name already exists", null, "CATEGORY_EXISTS");
    }

    data = { ...data, name: cleanName, nameKey };
  }

  return prisma.category.update({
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
