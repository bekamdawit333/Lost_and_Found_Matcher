import { Router } from "express";
import { authenticate } from "../middleware/authenticate.js";
import { AppError } from "../lib/errors.js";
import { createPrismaRepo } from "./prismaRepo.js";
import { getSuggestions } from "./suggestions.js";
import { browseFoundItems } from "../found/browse.js";

export const matchingRouter = Router();

const repo = createPrismaRepo();

function asyncHandler(fn) {
  return (req, res, next) =>
    Promise.resolve(fn(req, res, next)).catch(next);
}

// Browse and search available found items.
matchingRouter.get(
  "/found-items",
  authenticate,
  asyncHandler(async (req, res) => {
    const result = await browseFoundItems(req.query, repo);
    res.json(result);
  })
);

// Get matching suggestions for a lost report.
matchingRouter.get(
  "/lost-reports/:id/matches",
  authenticate,
  asyncHandler(async (req, res) => {
    const lostReportId = Number(req.params.id);

    if (!Number.isSafeInteger(lostReportId) || lostReportId < 1) {
      throw new AppError(400, "VALIDATION_ERROR", "Invalid lost report ID.", "id");
    }

    const result = await getSuggestions(
      req.user,
      lostReportId,
      repo,
      req.query
    );

    res.json(result);
  })
);
