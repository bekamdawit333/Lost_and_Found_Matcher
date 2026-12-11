import { conflictError, notFoundError } from "../../lib/errors.js";
import { prisma } from "../../lib/prisma.js";

/**
 * Shared atomic removal helper (FR-AB-04, NFR-04, NFR-10).
 * Sets `removedAt` on the target post and creates a `RemovalRecord` in one transaction.
 */
async function removePost({ modelKey, foreignKey, postType, postId, adminId, reason }) {
  const now = new Date();

  return prisma.$transaction(async (tx) => {
    const model = tx[modelKey];
    const post = await model.findUnique({
      where: { id: postId },
      select: { id: true, removedAt: true },
    });

    if (!post) {
      throw notFoundError(`${postType} not found`, "POST_NOT_FOUND");
    }

    if (post.removedAt !== null) {
      throw conflictError(`${postType} has already been removed`, null, "ALREADY_REMOVED");
    }

    await model.update({
      where: { id: postId },
      data: { removedAt: now },
    });

    const removalRecord = await tx.removalRecord.create({
      data: {
        adminId,
        [foreignKey]: postId,
        reason,
        createdAt: now,
      },
      select: {
        id: true,
        adminId: true,
        lostReportId: true,
        foundItemId: true,
        reason: true,
        createdAt: true,
      },
    });

    return {
      postType,
      postId,
      removedAt: now,
      removalRecord,
    };
  });
}

export function removeLostReport(lostReportId, adminId, reason) {
  return removePost({
    modelKey: "lostReport",
    foreignKey: "lostReportId",
    postType: "LOST_REPORT",
    postId: lostReportId,
    adminId,
    reason,
  });
}

export function removeFoundItem(foundItemId, adminId, reason) {
  return removePost({
    modelKey: "foundItem",
    foreignKey: "foundItemId",
    postType: "FOUND_ITEM",
    postId: foundItemId,
    adminId,
    reason,
  });
}
