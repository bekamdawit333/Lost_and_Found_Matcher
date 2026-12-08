import { z } from "zod";

export const postIdParamSchema = z.object({
  id: z.coerce
    .number({ invalid_type_error: "Post id must be a number" })
    .int("Post id must be an integer")
    .positive("Post id must be positive"),
});

export const removePostSchema = z.object({
  reason: z
    .string({ required_error: "Removal reason is required" })
    .trim()
    .min(3, "Removal reason must be at least 3 characters")
    .max(500, "Removal reason must be at most 500 characters"),
});
