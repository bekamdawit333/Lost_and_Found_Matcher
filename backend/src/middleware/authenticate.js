import { env } from "../config/env.js";
import { forbiddenError, unauthorizedError } from "../lib/errors.js";
import { prisma } from "../lib/prisma.js";
import { hashSessionToken } from "../lib/tokens.js";

function extractBearerToken(req) {
  const header = req.get("authorization");
  if (!header) {
    return null;
  }
  const [scheme, token] = header.split(" ");
  if (scheme?.toLowerCase() !== "bearer" || !token) {
    return null;
  }
  return token.trim() || null;
}

/**
 * Verifies the Bearer session token, enforces active session & account status,
 * and extends the inactivity expiry window (capped at renewableUntil).
 */
export async function authenticate(req, _res, next) {
  const rawToken = extractBearerToken(req);
  if (!rawToken) {
    return next(unauthorizedError("Missing or invalid authorization token"));
  }

  const tokenHash = hashSessionToken(rawToken);
  const now = new Date();

  const session = await prisma.session.findUnique({
    where: { tokenHash },
    include: {
      user: {
        select: {
          id: true,
          fullName: true,
          email: true,
          phone: true,
          role: true,
          isActive: true,
          createdAt: true,
        },
      },
    },
  });

  if (!session || session.endedAt !== null || session.expiresAt <= now) {
    return next(unauthorizedError("Session is invalid or has expired", "SESSION_EXPIRED"));
  }

  if (!session.user.isActive) {
    return next(forbiddenError("Account is deactivated", "ACCOUNT_DEACTIVATED"));
  }

  const ttlMs = env.sessionTtlMinutes * 60 * 1000;
  const extendedExpiry = new Date(Math.min(now.getTime() + ttlMs, session.renewableUntil.getTime()));

  await prisma.session.update({
    where: { id: session.id },
    data: {
      lastSeenAt: now,
      expiresAt: extendedExpiry,
    },
  });

  req.user = session.user;
  req.session = {
    id: session.id,
    expiresAt: extendedExpiry,
    renewableUntil: session.renewableUntil,
  };

  return next();
}
