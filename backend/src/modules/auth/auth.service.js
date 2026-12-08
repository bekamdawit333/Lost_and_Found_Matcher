import argon2 from "argon2";
import { env } from "../../config/env.js";
import { formatEatDateTime } from "../../lib/eat.js";
import {
  conflictError,
  forbiddenError,
  unauthorizedError,
  validationError,
} from "../../lib/errors.js";
import { prisma } from "../../lib/prisma.js";
import { generateSessionToken, hashSessionToken } from "../../lib/tokens.js";
import { computeFailedLoginUpdate, isAccountLocked } from "./lockout.js";

const DAY_MS = 24 * 60 * 60 * 1000;

const safeUserSelect = {
  id: true,
  fullName: true,
  email: true,
  phone: true,
  role: true,
  isActive: true,
  createdAt: true,
};

export async function registerUser({ fullName, email, phone, password }) {
  const existing = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });

  if (existing) {
    throw conflictError("An account with this email already exists", "email", "EMAIL_TAKEN");
  }

  const passwordHash = await argon2.hash(password);

  return prisma.user.create({
    data: {
      fullName,
      email,
      phone,
      passwordHash,
    },
    select: safeUserSelect,
  });
}

export async function loginUser({ email, password }) {
  const user = await prisma.user.findUnique({
    where: { email },
    select: {
      ...safeUserSelect,
      passwordHash: true,
      failedLoginCount: true,
      lockedUntil: true,
    },
  });

  if (!user) {
    throw unauthorizedError("Invalid email or password", "INVALID_CREDENTIALS");
  }

  if (!user.isActive) {
    throw forbiddenError("Account is deactivated", "ACCOUNT_DEACTIVATED");
  }

  const now = new Date();
  if (isAccountLocked(user.lockedUntil, now)) {
    throw forbiddenError(
      `Account is temporarily locked due to failed sign-in attempts. Try again after ${formatEatDateTime(user.lockedUntil)}`,
      "ACCOUNT_LOCKED",
      user.lockedUntil,
    );
  }

  const validPassword = await argon2.verify(user.passwordHash, password);
  if (!validPassword) {
    const nextState = computeFailedLoginUpdate(user, now);
    await prisma.user.update({
      where: { id: user.id },
      data: {
        failedLoginCount: nextState.failedLoginCount,
        lockedUntil: nextState.lockedUntil,
      },
    });

    if (nextState.isNowLocked) {
      throw forbiddenError(
        `Account is temporarily locked due to failed sign-in attempts. Try again after ${formatEatDateTime(nextState.lockedUntil)}`,
        "ACCOUNT_LOCKED",
        nextState.lockedUntil,
      );
    }

    throw unauthorizedError("Invalid email or password", "INVALID_CREDENTIALS");
  }

  if (user.failedLoginCount > 0 || user.lockedUntil !== null) {
    await prisma.user.update({
      where: { id: user.id },
      data: {
        failedLoginCount: 0,
        lockedUntil: null,
      },
    });
  }

  const rawToken = generateSessionToken();
  const tokenHash = hashSessionToken(rawToken);
  const expiresAt = new Date(now.getTime() + env.sessionTtlMinutes * 60 * 1000);
  const renewableUntil = new Date(now.getTime() + env.sessionMaxRenewalDays * DAY_MS);

  await prisma.session.create({
    data: {
      userId: user.id,
      tokenHash,
      lastSeenAt: now,
      expiresAt,
      renewableUntil,
    },
  });

  const {
    passwordHash: _passwordHash,
    failedLoginCount: _failedLoginCount,
    lockedUntil: _lockedUntil,
    ...safeUser
  } = user;

  return {
    token: rawToken,
    expiresAt,
    renewableUntil,
    user: safeUser,
  };
}

export async function logoutSession(sessionId) {
  await prisma.session.update({
    where: { id: sessionId },
    data: { endedAt: new Date() },
  });
}

export async function renewSession(sessionId) {
  const now = new Date();
  const session = await prisma.session.findUnique({
    where: { id: sessionId },
    select: {
      id: true,
      endedAt: true,
      expiresAt: true,
      renewableUntil: true,
    },
  });

  if (!session || session.endedAt !== null || session.expiresAt <= now) {
    throw unauthorizedError("Session is invalid or has expired", "SESSION_EXPIRED");
  }

  if (session.renewableUntil <= now) {
    throw unauthorizedError("Session renewal window has expired", "SESSION_RENEWAL_EXPIRED");
  }

  const ttlMs = env.sessionTtlMinutes * 60 * 1000;
  const expiresAt = new Date(Math.min(now.getTime() + ttlMs, session.renewableUntil.getTime()));

  await prisma.session.update({
    where: { id: session.id },
    data: {
      lastSeenAt: now,
      expiresAt,
    },
  });

  return {
    expiresAt,
    renewableUntil: session.renewableUntil,
  };
}

export async function changeUserPassword(userId, { currentPassword, newPassword }) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      passwordHash: true,
      isActive: true,
    },
  });

  if (!user) {
    throw unauthorizedError("Authentication required");
  }

  if (!user.isActive) {
    throw forbiddenError("Account is deactivated", "ACCOUNT_DEACTIVATED");
  }

  const validCurrentPassword = await argon2.verify(user.passwordHash, currentPassword);
  if (!validCurrentPassword) {
    throw validationError(
      "Current password is incorrect",
      "currentPassword",
      "INVALID_CURRENT_PASSWORD",
    );
  }

  const passwordHash = await argon2.hash(newPassword);
  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash },
  });
}
