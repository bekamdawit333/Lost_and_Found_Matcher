import { z } from "zod";

const emailSchema = z
  .string({ required_error: "Email is required" })
  .trim()
  .toLowerCase()
  .email("Email must be a valid email address")
  .max(255, "Email must be at most 255 characters");

export const passwordRuleSchema = z
  .string({ required_error: "Password is required" })
  .min(8, "Password must be at least 8 characters long")
  .max(128, "Password must be at most 128 characters")
  .refine((val) => /[a-zA-Z]/.test(val), "Password must include at least one letter")
  .refine((val) => /[0-9]/.test(val), "Password must include at least one number");

export const registerSchema = z.object({
  fullName: z
    .string({ required_error: "Full name is required" })
    .trim()
    .min(2, "Full name must be at least 2 characters")
    .max(120, "Full name must be at most 120 characters"),
  email: emailSchema,
  phone: z
    .string({ required_error: "Contact phone number is required" })
    .trim()
    .min(7, "Phone number must be at least 7 characters")
    .max(30, "Phone number must be at most 30 characters")
    .regex(/^[+\d\s()-]+$/, "Phone number contains invalid characters"),
  password: passwordRuleSchema,
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z
    .string({ required_error: "Password is required" })
    .min(1, "Password is required"),
});

export const changePasswordSchema = z.object({
  currentPassword: z
    .string({ required_error: "Current password is required" })
    .min(1, "Current password is required"),
  newPassword: passwordRuleSchema,
});
