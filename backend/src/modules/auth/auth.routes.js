import { Router } from "express";
import { authenticate } from "../../middleware/authenticate.js";
import { validate } from "../../middleware/validate.js";
import { changePassword, login, logout, me, register, renew } from "./auth.controller.js";
import { changePasswordSchema, loginSchema, registerSchema } from "./auth.schemas.js";

export const authRouter = Router();

authRouter.post("/register", validate(registerSchema), register);
authRouter.post("/login", validate(loginSchema), login);
authRouter.post("/logout", authenticate, logout);
authRouter.post("/renew", authenticate, renew);
authRouter.post("/change-password", authenticate, validate(changePasswordSchema), changePassword);
authRouter.get("/me", authenticate, me);
