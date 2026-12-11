import { AppError } from "../lib/errors.js";

export function notFoundHandler(_req, res) {
  return res.status(404).json({
    error: {
      code: "NOT_FOUND",
      message: "The requested resource was not found",
    },
  });
}

export function errorHandler(err, _req, res, _next) {
  if (err instanceof AppError) {
    if (err.retryAt) {
      const retryDate = err.retryAt instanceof Date ? err.retryAt : new Date(err.retryAt);
      const secondsUntilRetry = Math.max(1, Math.ceil((retryDate.getTime() - Date.now()) / 1000));
      res.set("Retry-After", String(secondsUntilRetry));
    }
    return res.status(err.statusCode).json(err.toJSON());
  }

  // Handle malformed JSON bodies from express.json()
  if (err?.type === "entity.parse.failed") {
    return res.status(400).json({
      error: {
        code: "INVALID_JSON",
        message: "Request body contains invalid JSON",
      },
    });
  }

  // Fallback for Prisma unique constraint violations
  if (err?.code === "P2002") {
    const target = Array.isArray(err.meta?.target) ? err.meta.target[0] : null;
    return res.status(409).json({
      error: {
        code: "CONFLICT",
        message: "A record with this value already exists",
        ...(target ? { field: String(target) } : {}),
      },
    });
  }

  console.error(err);
  return res.status(500).json({
    error: {
      code: "INTERNAL_ERROR",
      message: "An unexpected error occurred",
    },
  });
}
