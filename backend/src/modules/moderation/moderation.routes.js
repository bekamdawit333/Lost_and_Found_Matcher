import { Router } from "express";
import { authenticate } from "../../middleware/authenticate.js";
import { requireAdmin } from "../../middleware/authorize.js";
import { validate } from "../../middleware/validate.js";
import { handleRemoveFoundItem, handleRemoveLostReport } from "./moderation.controller.js";
import { postIdParamSchema, removePostSchema } from "./moderation.schemas.js";

export const moderationRouter = Router();

moderationRouter.use(authenticate, requireAdmin);

moderationRouter.post(
  "/lost-reports/:id/remove",
  validate(postIdParamSchema, "params"),
  validate(removePostSchema),
  handleRemoveLostReport,
);

moderationRouter.post(
  "/found-items/:id/remove",
  validate(postIdParamSchema, "params"),
  validate(removePostSchema),
  handleRemoveFoundItem,
);
