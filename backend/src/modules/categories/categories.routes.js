
import { Router } from "express";
import { authenticate } from "../../middleware/authenticate.js";
import { requireAdmin } from "../../middleware/authorize.js";
import { validate } from "../../middleware/validate.js";
import {
  createCategoryHandler,
  listCategoriesHandler,
  updateCategoryHandler,
} from "./categories.controller.js";
import {
  categoryIdParamSchema,
  createCategorySchema,
  updateCategorySchema,
} from "./categories.schemas.js";

export const categoriesRouter = Router();

categoriesRouter.get("/", authenticate, listCategoriesHandler);

categoriesRouter.post(
  "/",
  authenticate,
  requireAdmin,
  validate(createCategorySchema),
  createCategoryHandler,
);

categoriesRouter.patch(
  "/:id",
  authenticate,
  requireAdmin,
  validate(categoryIdParamSchema, "params"),
  validate(updateCategorySchema),
  updateCategoryHandler,
);
