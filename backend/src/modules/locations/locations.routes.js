
import { Router } from "express";
import { authenticate } from "../../middleware/authenticate.js";
import { requireAdmin } from "../../middleware/authorize.js";
import { validate } from "../../middleware/validate.js";
import {
  createLocationHandler,
  listLocationsHandler,
  updateLocationHandler,
} from "./locations.controller.js";
import {
  createLocationSchema,
  locationIdParamSchema,
  updateLocationSchema,
} from "./locations.schemas.js";

export const locationsRouter = Router();

locationsRouter.get("/", authenticate, listLocationsHandler);

locationsRouter.post(
  "/",
  authenticate,
  requireAdmin,
  validate(createLocationSchema),
  createLocationHandler,
);

locationsRouter.patch(
  "/:id",
  authenticate,
  requireAdmin,
  validate(locationIdParamSchema, "params"),
  validate(updateLocationSchema),
  updateLocationHandler,
);
