import argon2 from "argon2";
import { env } from "../../config/env.js";
import { conflictError, forbiddenError, unauthorizedError } from "../../lib/errors.js";
import { prisma } from "../../lib/prisma.js";
import { generateSessionToken, hashSessionToken } from "../../lib/tokens.js";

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
  if (user.lockedUntil && user.lockedUntil > now) {
    throw forbiddenError("Account is temporarily locked due to failed sign-in attempts", "ACCOUNT_LOCKED");
  }

  const validPassword = await argon2.verify(user.passwordHash, password);
  if (!validPassword) {
    throw unauthorizedError("Invalid email or password", "INVALID_CREDENTIALS");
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

  const { passwordHash: _passwordHash, lockedUntil: _lockedUntil, ...safeUser } = user;

  return {
    token: rawToken,
    expiresAt,
    renewableUntil,
    user: safeUser,
  };
}
