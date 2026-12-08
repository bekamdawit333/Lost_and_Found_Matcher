/**
 * Standard application error matching NFR-07:
 * { error: { code, message, field? } }
 */
export class AppError extends Error {
  constructor(statusCode, code, message, field = null) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.code = code;
    this.field = field;
  }

  toJSON() {
    const payload = {
      code: this.code,
      message: this.message,
    };
    if (this.field) {
      payload.field = this.field;
    }
    return { error: payload };
  }
}

export function validationError(message, field = null, code = "VALIDATION_ERROR") {
  return new AppError(400, code, message, field);
}

export function unauthorizedError(message = "Authentication required", code = "UNAUTHORIZED") {
  return new AppError(401, code, message);
}

export function forbiddenError(message = "You do not have permission to perform this action", code = "FORBIDDEN") {
  return new AppError(403, code, message);
}

export function notFoundError(message = "The requested resource was not found", code = "NOT_FOUND") {
  return new AppError(404, code, message);
}

export function conflictError(message, field = null, code = "CONFLICT") {
  return new AppError(409, code, message, field);
}

export function tooManyRequestsError(message, code = "RATE_LIMIT_EXCEEDED") {
  return new AppError(429, code, message);
}
