// FR-FI-06 / FR-FI-07: Browse, filter, keyword search and pagination.

import { AppError } from "../lib/errors.js";
import { parsePaging } from "../common/paging.js";
import { isValidDay } from "../common/dates.js";
import { toListItem } from "./publicItem.js";

function intField(q, name) {
  if (q[name] === undefined || q[name] === "") return undefined;

  const n = Number(q[name]);

  if (!Number.isInteger(n) || n < 1) {
    throw new AppError(400, "VALIDATION_ERROR", `${name} must be a valid id.`, name);
  }

  return n;
}

function dayField(q, name) {
  if (q[name] === undefined || q[name] === "") return undefined;

  if (!isValidDay(q[name])) {
    throw new AppError(
      400,
      "VALIDATION_ERROR",
      `${name} must be a date in YYYY-MM-DD form.`,
      name
    );
  }

  return q[name];
}

export function parseFilters(q) {
  const filters = {
    categoryId: intField(q, "categoryId"),
    locationId: intField(q, "locationId"),
    from: dayField(q, "from"),
    to: dayField(q, "to"),
    keywords: [],
  };

  if (filters.from && filters.to && filters.from > filters.to) {
    throw new AppError(
      400,
      "VALIDATION_ERROR",
      "from must not be after to.",
      "from"
    );
  }

  if (q.q !== undefined) {
    const text = String(q.q).trim();

    if (text.length > 100) {
      throw new AppError(
        400,
        "VALIDATION_ERROR",
        "q must be 100 characters or fewer.",
        "q"
      );
    }

    filters.keywords = text.toLowerCase().split(/\s+/).filter(Boolean);
  }

  return filters;
}

export async function browseFoundItems(query, repo) {
  const filters = parseFilters(query);
  const { page, pageSize, offset } = parsePaging(query);

  const { rows, total } = await repo.searchFound(filters, {
    limit: pageSize,
    offset,
  });

  return {
    items: rows.map(toListItem),
    total,
    page,
    pageSize,
  };
}
