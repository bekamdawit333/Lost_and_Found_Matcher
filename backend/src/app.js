import express from "express";

import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";

import { authRouter } from "./modules/auth/auth.routes.js";
import { moderationRouter } from "./modules/moderation/moderation.routes.js";
import { adminUsersRouter } from "./modules/users/users.routes.js";
import { matchingRouter } from "./matching/matching.routes.js";

import { categoriesRouter } from "./modules/categories/categories.routes.js";
import { locationsRouter } from "./modules/locations/locations.routes.js";
import { lostReportsRouter } from "./modules/lost-reports/lost-reports.routes.js";
import { foundItemsRouter } from "./modules/found-items/found-items.routes.js";

export const app = express();

app.use(express.json());

app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

// Existing routes
app.use("/api/auth", authRouter);
app.use("/api/admin/users", adminUsersRouter);
app.use("/api/admin/moderation", moderationRouter);
app.use("/api", matchingRouter);

// Member 2 routes
app.use("/api/categories", categoriesRouter);
app.use("/api/locations", locationsRouter);
app.use("/api/lost-reports", lostReportsRouter);
app.use("/api/found-items", foundItemsRouter);

// Keep these two LAST
app.use(notFoundHandler);
app.use(errorHandler);