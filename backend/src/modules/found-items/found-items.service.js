
import {
  conflictError,
  notFoundError,
} from "../../lib/errors.js";
import { assertOwnerOrAdmin } from "../../middleware/authorize.js";
import { prisma } from "../../lib/prisma.js";

const foundItemSelect = {
  id: true,
  finderId: true,
  title: true,
  description: true,
  categoryId: true,
  locationId: true,
  dateFound: true,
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

// Never include keepingPlace or verificationAnswer in ordinary responses.
function presentFoundItem(item) {
  if (!item) return item;

  const {
    keepingPlace,
    verificationAnswer,
    ...publicItem
  } = item;

  return publicItem;
}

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
      throw notFoundError(
        "Active campus location not found",
        "LOCATION_NOT_FOUND",
      );
    }
  }
}

async function getFoundItemOrFail(id) {
  const item = await prisma.foundItem.findUnique({
    where: { id },
  });

  if (!item || item.removedAt !== null) {
    throw notFoundError("Found item not found", "FOUND_ITEM_NOT_FOUND");
  }

  return item;
}

export async function createFoundItem(finderId, data) {
  await checkActiveLookups(data.categoryId, data.locationId);

  const item = await prisma.foundItem.create({
    data: {
      ...data,
      finderId,
    },
    select: foundItemSelect,
  });

  return presentFoundItem(item);
}

export async function listFoundItems() {
  const items = await prisma.foundItem.findMany({
    where: {
      status: "AVAILABLE",
      removedAt: null,
    },
    orderBy: { createdAt: "desc" },
    select: foundItemSelect,
  });

  return items.map(presentFoundItem);
}

export async function getFoundItem(id, user) {
  const item = await getFoundItemOrFail(id);

  if (item.status !== "AVAILABLE") {
    assertOwnerOrAdmin(user, item.finderId);
  }

  const result = await prisma.foundItem.findUnique({
    where: { id },
    select: foundItemSelect,
  });

  return presentFoundItem(result);
}

export async function updateFoundItem(id, user, data) {
  const item = await getFoundItemOrFail(id);
  assertOwnerOrAdmin(user, item.finderId);

  if (item.status !== "AVAILABLE") {
    throw conflictError(
      "Only available found items can be edited",
      null,
      "ITEM_NOT_AVAILABLE",
    );
  }

  await checkActiveLookups(data.categoryId, data.locationId);

  const updated = await prisma.foundItem.update({
    where: { id },
    data,
    select: foundItemSelect,
  });

  return presentFoundItem(updated);
}

export async function withdrawFoundItem(id, user) {
  const item = await getFoundItemOrFail(id);
  assertOwnerOrAdmin(user, item.finderId);

  if (item.status !== "AVAILABLE") {
    throw conflictError(
      "Only available found items can be withdrawn",
      null,
      "ITEM_NOT_AVAILABLE",
    );
  }

  const updated = await prisma.foundItem.update({
    where: { id },
    data: { status: "WITHDRAWN" },
    select: foundItemSelect,
  });

  return presentFoundItem(updated);
}
