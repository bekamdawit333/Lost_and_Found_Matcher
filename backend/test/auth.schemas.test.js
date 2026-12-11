import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { changePasswordSchema, registerSchema } from "../src/modules/auth/auth.schemas.js";

describe("M1-02 & M1-07 auth validation schemas", () => {
  it("normalizes email casing and whitespace on registration", () => {
    const parsed = registerSchema.parse({
      fullName: "  Abreham Tesfaye  ",
      email: "  Abreham@Campus.EDU ",
      phone: "+251 911 223344",
      password: "Password1",
    });

    assert.equal(parsed.fullName, "Abreham Tesfaye");
    assert.equal(parsed.email, "abreham@campus.edu");
  });

  it("rejects weak passwords without 8 chars, a letter, and a number", () => {
    assert.equal(registerSchema.safeParse({
      fullName: "Abreham",
      email: "a@campus.edu",
      phone: "0911223344",
      password: "short1",
    }).success, false);

    assert.equal(registerSchema.safeParse({
      fullName: "Abreham",
      email: "a@campus.edu",
      phone: "0911223344",
      password: "onlyletters",
    }).success, false);

    assert.equal(registerSchema.safeParse({
      fullName: "Abreham",
      email: "a@campus.edu",
      phone: "0911223344",
      password: "12345678",
    }).success, false);
  });

  it("validates currentPassword and newPassword rules on changePassword", () => {
    assert.equal(changePasswordSchema.safeParse({
      currentPassword: "",
      newPassword: "NewPassword1",
    }).success, false);

    assert.equal(changePasswordSchema.safeParse({
      currentPassword: "OldPassword1",
      newPassword: "weak",
    }).success, false);

    assert.equal(changePasswordSchema.safeParse({
      currentPassword: "OldPassword1",
      newPassword: "NewPassword1",
    }).success, true);
  });
});
