import { z } from "zod";

export const userIdParamSchema = z.object({
  id: z.coerce
    .number({ invalid_type_error: "User id must be a number" })
    .int("User id must be an integer")
    .positive("User id must be positive"),
});

export const updateUserRoleSchema = z.object({
  role: z.enum(["USER", "ADMIN"]).default("ADMIN"),
});

export const updateUserStatusSchema = z.object({
  isActive: z.boolean({ required_error: "isActive must be a boolean" }),
});
