import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { AppError } from "../src/lib/errors.js";
import { assertOwnerOrAdmin, authorize, requireAdmin } from "../src/middleware/authorize.js";

function runMiddleware(middleware, req) {
  return new Promise((resolve) => {
    middleware(req, {}, (err) => resolve(err ?? null));
  });
}

describe("M1-04 role check middleware (authorize)", () => {
  it("returns 401 UNAUTHORIZED when req.user is missing", async () => {
    const err = await runMiddleware(authorize("USER", "ADMIN"), {});
    assert.ok(err instanceof AppError);
    assert.equal(err.statusCode, 401);
    assert.equal(err.code, "UNAUTHORIZED");
  });

  it("refuses USER on ADMIN-only operations with 403 FORBIDDEN", async () => {
    const err = await runMiddleware(requireAdmin, { user: { id: 2, role: "USER" } });
    assert.ok(err instanceof AppError);
    assert.equal(err.statusCode, 403);
    assert.equal(err.code, "FORBIDDEN");
  });

  it("allows ADMIN on ADMIN-only operations", async () => {
    const err = await runMiddleware(requireAdmin, { user: { id: 1, role: "ADMIN" } });
    assert.equal(err, null);
  });

  it("allows both USER and ADMIN when both roles are permitted", async () => {
    const middleware = authorize("USER", "ADMIN");
    assert.equal(await runMiddleware(middleware, { user: { id: 2, role: "USER" } }), null);
    assert.equal(await runMiddleware(middleware, { user: { id: 1, role: "ADMIN" } }), null);
  });

  it("enforces owner-or-admin checks without leaking details", () => {
    assert.doesNotThrow(() => assertOwnerOrAdmin({ id: 5, role: "USER" }, 5));
    assert.doesNotThrow(() => assertOwnerOrAdmin({ id: 1, role: "ADMIN" }, 99));
    assert.throws(
      () => assertOwnerOrAdmin({ id: 5, role: "USER" }, 99),
      (err) => err instanceof AppError && err.statusCode === 403 && err.code === "FORBIDDEN",
    );
  });
});
