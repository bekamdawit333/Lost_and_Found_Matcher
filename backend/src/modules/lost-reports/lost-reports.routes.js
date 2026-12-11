
import { Router } from "express";
import { authenticate } from "../../middleware/authenticate.js";
import { validate } from "../../middleware/validate.js";
import {
  closeLostReportHandler,
  createLostReportHandler,
  getLostReportHandler,
  listLostReportsHandler,
  updateLostReportHandler,
} from "./lost-reports.controller.js";
import {
  createLostReportSchema,
  lostReportIdParamSchema,
  updateLostReportSchema,
} from "./lost-reports.schemas.js";

export const lostReportsRouter = Router();

lostReportsRouter.use(authenticate);

lostReportsRouter.get("/", listLostReportsHandler);

lostReportsRouter.post(
  "/",
  validate(createLostReportSchema),
  createLostReportHandler,
);

lostReportsRouter.get(
  "/:id",
  validate(lostReportIdParamSchema, "params"),
  getLostReportHandler,
);

lostReportsRouter.patch(
  "/:id",
  validate(lostReportIdParamSchema, "params"),
  validate(updateLostReportSchema),
  updateLostReportHandler,
);

lostReportsRouter.patch(
  "/:id/close",
  validate(lostReportIdParamSchema, "params"),
  closeLostReportHandler,
);
