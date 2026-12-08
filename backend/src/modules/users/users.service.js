import { forbiddenError, notFoundError } from "../../lib/errors.js";
import { prisma } from "../../lib/prisma.js";

const safeUserSelect = {
  id: true,
  fullName: true,
  email: true,
  phone: true,
  role: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
};

export async function updateUserRole(targetUserId, role, actorUserId) {
  const target = await prisma.user.findUnique({
    where: { id: targetUserId },
    select: { id: true },
  });

  if (!target) {
    throw notFoundError("User not found", "USER_NOT_FOUND");
  }

  if (targetUserId === actorUserId && role !== "ADMIN") {
    throw forbiddenError("Administrators cannot remove their own Administrator role");
  }

  return prisma.user.update({
    where: { id: targetUserId },
    data: { role },
    select: safeUserSelect,
  });
}

export async function setUserActiveStatus(targetUserId, isActive, actorUserId) {
  const target = await prisma.user.findUnique({
    where: { id: targetUserId },
    select: { id: true },
  });

  if (!target) {
    throw notFoundError("User not found", "USER_NOT_FOUND");
  }

  if (targetUserId === actorUserId && !isActive) {
    throw forbiddenError("Administrators cannot deactivate their own account");
  }

  return prisma.$transaction(async (tx) => {
    const updatedUser = await tx.user.update({
      where: { id: targetUserId },
      data: { isActive },
      select: safeUserSelect,
    });

    if (!isActive) {
      await tx.session.updateMany({
        where: {
          userId: targetUserId,
          endedAt: null,
        },
        data: { endedAt: new Date() },
      });
    }

    return updatedUser;
  });
}
