// FR-MT-01..06: Ranked suggestions for one open lost report.

import { AppError } from "../lib/errors.js";
import { parsePaging } from "../common/paging.js";
import { scoreMatch } from "./score.js";
import { toListItem } from "../found/publicItem.js";

const ROLE_ADMIN = "ADMIN";

export async function getSuggestions(user, lostReportId, repo, query = {}) {
  const report = await repo.getLostReport(lostReportId);

  // BR-03: Do not reveal another person's report.
  if (!report || (report.ownerId !== user.id && user.role !== ROLE_ADMIN)) {
    throw new AppError(404, "NOT_FOUND", "Lost report not found.");
  }

  if (report.status !== "OPEN") {
    throw new AppError(
      409,
      "REPORT_NOT_OPEN",
      "Suggestions are only available for open lost reports."
    );
  }

  const { page, pageSize, offset } = parsePaging(query);

  // FR-MT-05: Suggestions are calculated from current database records.
  const candidates = await repo.findMatchCandidates({
    categoryId: report.categoryId,
    foundOnOrAfter: report.dateLost,
    excludeFinderId: report.ownerId,
  });

  const ranked = candidates
    .filter(
      (item) =>
        item.status === "AVAILABLE" &&
        item.finderId !== report.ownerId
    )
    .map((item) => ({
      item,
      result: scoreMatch(report, item),
    }))
    .filter((x) => x.result.isMatch)
    .sort(
      (a, b) =>
        b.result.score - a.result.score ||
        String(a.item.dateFound).localeCompare(String(b.item.dateFound)) ||
        a.item.id - b.item.id
    );

  return {
    reportId: report.id,
    total: ranked.length,
    page,
    pageSize,
    suggestions: ranked.slice(offset, offset + pageSize).map(({ item, result }) => ({
      score: result.score,
      reasons: result.reasons,
      breakdown: result.breakdown,
      item: toListItem(item),
    })),
  };
}
