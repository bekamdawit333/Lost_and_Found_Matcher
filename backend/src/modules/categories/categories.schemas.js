
import { z } from "zod";

export const categoryIdParamSchema = z.object({
  id: z.coerce
    .number({ invalid_type_error: "Category id must be a number" })
    .int("Category id must be an integer")
    .positive("Category id must be positive"),
});

export const createCategorySchema = z.object({
  name: z
    .string({ required_error: "Category name is required" })
    .trim()
    .min(2, "Category name must be at least 2 characters")
    .max(100, "Category name must be at most 100 characters"),
});

export const updateCategorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Category name must be at least 2 characters")
    .max(100, "Category name must be at most 100 characters")
    .optional(),
  isActive: z.boolean().optional(),
}).refine(
  (data) => data.name !== undefined || data.isActive !== undefined,
  { message: "At least one field must be provided" },
);
