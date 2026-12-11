// NFR-06: at most 50 entries at a time.

import { AppError } from "../lib/errors.js";

export const MAX_PAGE_SIZE = 50;

export function parsePaging(q) {
  const page = q.page === undefined ? 1 : Number(q.page);

  let pageSize = q.pageSize === undefined ? 20 : Number(q.pageSize);

  if (!Number.isInteger(page) || page < 1) {
    throw new AppError(
      400,
      "VALIDATION_ERROR",
      "page must be a whole number of 1 or more.",
      "page"
    );
  }

  if (!Number.isInteger(pageSize) || pageSize < 1) {
    throw new AppError(
      400,
      "VALIDATION_ERROR",
      "pageSize must be a whole number of 1 or more.",
      "pageSize"
    );
  }

  pageSize = Math.min(pageSize, MAX_PAGE_SIZE);

  return {
    page,
    pageSize,
    offset: (page - 1) * pageSize,
  };
}
