import assert from "node:assert/strict";
import { describe, it } from "node:test";

const RUN_LIVE = process.env.RUN_LIVE_TESTS === "1";
const BASE_URL = process.env.BASE_URL ?? "http://localhost:3000";

async function api(path, { method = "GET", token, body } = {}) {
  const headers = { "content-type": "application/json" };
  if (token) {
    headers.authorization = `Bearer ${token}`;
  }
  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await response.json().catch(() => ({}));
  return { status: response.status, data };
}

describe(
  "M1-14 live HTTP acceptance checks (SRS 8.1)",
  { skip: !RUN_LIVE && "Set RUN_LIVE_TESTS=1 with a running server and DB to execute" },
  () => {
    it("covers registration, duplicate email, weak password, 5-attempt lock, sign-out, and admin refusal", async () => {
      const email = `m1-accept-${Date.now()}@campus.test`;
      const password = "Password1";

      // 1. Weak password refused
      const weak = await api("/api/auth/register", {
        method: "POST",
        body: { fullName: "Test User", email, phone: "+251911000001", password: "weak" },
      });
      assert.equal(weak.status, 400);
      assert.equal(weak.data.error.field, "password");

      // 2. Register new user
      const reg = await api("/api/auth/register", {
        method: "POST",
        body: { fullName: "Test User", email, phone: "+251911000001", password },
      });
      assert.equal(reg.status, 201);
      assert.equal(reg.data.user.passwordHash, undefined);

      // 3. Duplicate email refused (case-insensitive)
      const dup = await api("/api/auth/register", {
        method: "POST",
        body: {
          fullName: "Test User",
          email: email.toUpperCase(),
          phone: "+251911000001",
          password,
        },
      });
      assert.equal(dup.status, 409);

      // 4. Sign in, check /me, and verify USER is refused admin endpoints
      const login = await api("/api/auth/login", {
        method: "POST",
        body: { email, password },
      });
      assert.equal(login.status, 200);
      const token = login.data.token;

      const adminAttempt = await api("/api/admin/users/1/deactivate", {
        method: "PATCH",
        token,
      });
      assert.equal(adminAttempt.status, 403);

      // 5. Sign out invalidates the token
      const logout = await api("/api/auth/logout", { method: "POST", token });
      assert.equal(logout.status, 200);
      const afterLogout = await api("/api/auth/me", { token });
      assert.equal(afterLogout.status, 401);

      // 6. Five consecutive failed logins lock the account
      for (let i = 0; i < 4; i += 1) {
        const fail = await api("/api/auth/login", {
          method: "POST",
          body: { email, password: "WrongPassword1" },
        });
        assert.equal(fail.status, 401);
      }
      const fifth = await api("/api/auth/login", {
        method: "POST",
        body: { email, password: "WrongPassword1" },
      });
      assert.equal(fifth.status, 403);
      assert.equal(fifth.data.error.code, "ACCOUNT_LOCKED");
    });
  },
);
