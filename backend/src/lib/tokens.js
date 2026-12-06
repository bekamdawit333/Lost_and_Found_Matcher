import { createHash, randomBytes } from "node:crypto";

/**
 * Generates an opaque, URL-safe random session token.
 * Only its SHA-256 hash is stored in the database.
 */
export function generateSessionToken() {
  return randomBytes(32).toString("base64url");
}

/**
 * Computes a deterministic SHA-256 hex digest of a raw session token.
 */
export function hashSessionToken(token) {
  return createHash("sha256").update(token).digest("hex");
}
