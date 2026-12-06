import { validationError } from "../lib/errors.js";

/**
 * Validates req[source] against a Zod schema and replaces it with parsed data.
 */
export function validate(schema, source = "body") {
  return (req, _res, next) => {
    const result = schema.safeParse(req[source] ?? {});
    if (!result.success) {
      const issue = result.error.issues[0];
      const field = issue?.path?.length ? issue.path.join(".") : null;
      const message = issue?.message || "Invalid input";
      return next(validationError(message, field));
    }
    req[source] = result.data;
    return next();
  };
}
