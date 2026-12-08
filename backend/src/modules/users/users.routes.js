import { Router } from "express";
import { authenticate } from "../../middleware/authenticate.js";
import { requireAdmin } from "../../middleware/authorize.js";
import { validate } from "../../middleware/validate.js";
import {
  changeRole,
  changeStatus,
  deactivateUser,
  reactivateUser,
} from "./users.controller.js";
import {
  updateUserRoleSchema,
  updateUserStatusSchema,
  userIdParamSchema,
} from "./users.schemas.js";

export const adminUsersRouter = Router();

adminUsersRouter.use(authenticate, requireAdmin);

adminUsersRouter.patch(
  "/:id/role",
  validate(userIdParamSchema, "params"),
  validate(updateUserRoleSchema),
  changeRole,
);

adminUsersRouter.patch(
  "/:id/status",
  validate(userIdParamSchema, "params"),
  validate(updateUserStatusSchema),
  changeStatus,
);

adminUsersRouter.patch(
  "/:id/deactivate",
  validate(userIdParamSchema, "params"),
  deactivateUser,
);

adminUsersRouter.patch(
  "/:id/reactivate",
  validate(userIdParamSchema, "params"),
  reactivateUser,
);
