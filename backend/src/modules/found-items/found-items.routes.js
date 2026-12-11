
import { Router } from "express";
import { authenticate } from "../../middleware/authenticate.js";
import { validate } from "../../middleware/validate.js";
import {
  createFoundItemHandler,
  getFoundItemHandler,
  listFoundItemsHandler,
  updateFoundItemHandler,
  withdrawFoundItemHandler,
} from "./found-items.controller.js";
import {
  createFoundItemSchema,
  foundItemIdParamSchema,
  updateFoundItemSchema,
} from "./found-items.schemas.js";

export const foundItemsRouter = Router();

foundItemsRouter.use(authenticate);

foundItemsRouter.get("/", listFoundItemsHandler);

foundItemsRouter.post(
  "/",
  validate(createFoundItemSchema),
  createFoundItemHandler,
);

foundItemsRouter.get(
  "/:id",
  validate(foundItemIdParamSchema, "params"),
  getFoundItemHandler,
);

foundItemsRouter.patch(
  "/:id",
  validate(foundItemIdParamSchema, "params"),
  validate(updateFoundItemSchema),
  updateFoundItemHandler,
);

foundItemsRouter.patch(
  "/:id/withdraw",
  validate(foundItemIdParamSchema, "params"),
  withdrawFoundItemHandler,
);
