
import { z } from "zod";

export const locationIdParamSchema = z.object({
  id: z.coerce
    .number({ invalid_type_error: "Location id must be a number" })
    .int("Location id must be an integer")
    .positive("Location id must be positive"),
});

export const createLocationSchema = z.object({
  name: z
    .string({ required_error: "Location name is required" })
    .trim()
    .min(2, "Location name must be at least 2 characters")
    .max(100, "Location name must be at most 100 characters"),
});

export const updateLocationSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  isActive: z.boolean().optional(),
}).refine(
  (data) => data.name !== undefined || data.isActive !== undefined,
  { message: "At least one field must be provided" },
);
