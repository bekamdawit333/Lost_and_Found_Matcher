import express from "express";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import { authRouter } from "./modules/auth/auth.routes.js";
import { moderationRouter } from "./modules/moderation/moderation.routes.js";
import { adminUsersRouter } from "./modules/users/users.routes.js";
import { matchingRouter } from "./matching/matching.routes.js";

export const app = express();

app.use(express.json());

app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

app.use("/api/auth", authRouter);
app.use("/api/admin/users", adminUsersRouter);
app.use("/api/admin/moderation", moderationRouter);
app.use("/api", matchingRouter);

app.use(notFoundHandler);
app.use(errorHandler);
