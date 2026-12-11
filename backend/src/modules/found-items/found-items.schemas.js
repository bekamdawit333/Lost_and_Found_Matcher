
import { z } from "zod";

export const foundItemIdParamSchema = z.object({
  id: z.coerce
    .number({ invalid_type_error: "Found item id must be a number" })
    .int("Found item id must be an integer")
    .positive("Found item id must be positive"),
});

export const createFoundItemSchema = z.object({
  title: z.string().trim().min(3).max(150),
  description: z.string().trim().min(10).max(2000),
  categoryId: z.coerce.number().int().positive(),
  locationId: z.coerce.number().int().positive(),
  dateFound: z.coerce.date(),
  keepingPlace: z.string().trim().min(2).max(300),
  verificationQuestion: z.string().trim().min(5).max(500),
  verificationAnswer: z.string().trim().min(1).max(500),
});

export const updateFoundItemSchema = z.object({
  title: z.string().trim().min(3).max(150).optional(),
  description: z.string().trim().min(10).max(2000).optional(),
  categoryId: z.coerce.number().int().positive().optional(),
  locationId: z.coerce.number().int().positive().optional(),
  dateFound: z.coerce.date().optional(),
  keepingPlace: z.string().trim().min(2).max(300).optional(),
  verificationQuestion: z.string().trim().min(5).max(500).optional(),
  verificationAnswer: z.string().trim().min(1).max(500).optional(),
}).refine(
  (data) => Object.keys(data).length > 0,
  { message: "At least one field must be provided" },
);
