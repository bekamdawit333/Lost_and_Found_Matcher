import { AppError, forbiddenError, unauthorizedError } from "../lib/errors.js";

/**
 * Role-based access control middleware (FR-AC-09, NFR-02).
 *
 * Usage:
 *   router.post("/categories", authenticate, authorize("ADMIN"), handler);
 *   router.post("/lost-reports", authenticate, authorize("USER", "ADMIN"), handler);
 *
 * Must run after `authenticate` so `req.user` is populated.
 */
export function authorize(...allowedRoles) {
  const allowed = new Set(allowedRoles);

  return (req, _res, next) => {
    if (!req.user) {
      return next(unauthorizedError("Authentication required"));
    }

    if (allowed.size > 0 && !allowed.has(req.user.role)) {
      return next(
        forbiddenError("You do not have permission to perform this action"),
      );
    }

    return next();
  };
}

/**
 * Shorthand middleware restricting an operation to administrators.
 */
export const requireAdmin = authorize("ADMIN");

/**
 * Checks whether the current user owns a resource or is an administrator (NFR-02).
 * Refuses access without revealing whether a protected record exists.
 */
export function assertOwnerOrAdmin(user, ownerId, message = "You do not have permission to access this resource") {
  if (!user) {
    throw unauthorizedError("Authentication required");
  }
  if (user.role === "ADMIN" || user.id === ownerId) {
    return;
  }
  throw new AppError(403, "FORBIDDEN", message);
}
