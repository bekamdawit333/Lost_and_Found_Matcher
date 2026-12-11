
import { z } from "zod";

export const lostReportIdParamSchema = z.object({
  id: z.coerce
    .number({ invalid_type_error: "Report id must be a number" })
    .int("Report id must be an integer")
    .positive("Report id must be positive"),
});

export const createLostReportSchema = z.object({
  title: z.string().trim().min(3).max(150),
  description: z.string().trim().min(10).max(2000),
  categoryId: z.coerce.number().int().positive(),
  locationId: z.coerce.number().int().positive(),
  dateLost: z.coerce.date(),
  distinguishingMarks: z.string().trim().max(1000).optional().nullable(),
});

export const updateLostReportSchema = z.object({
  title: z.string().trim().min(3).max(150).optional(),
  description: z.string().trim().min(10).max(2000).optional(),
  categoryId: z.coerce.number().int().positive().optional(),
  locationId: z.coerce.number().int().positive().optional(),
  dateLost: z.coerce.date().optional(),
  distinguishingMarks: z.string().trim().max(1000).optional().nullable(),
}).refine(
  (data) => Object.keys(data).length > 0,
  { message: "At least one field must be provided" },
);
