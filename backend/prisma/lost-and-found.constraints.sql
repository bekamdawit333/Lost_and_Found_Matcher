-- M1-01: Database constraints and indexes for users and sessions
-- Apply as a custom migration after the initial Prisma migration
-- (see header note in backend/prisma/schema.prisma).

-- Enforce normalized lowercase/trimmed emails and case-insensitive uniqueness (FR-AC-02)
ALTER TABLE "users"
  ADD CONSTRAINT "users_email_normalized_chk"
  CHECK ("email" = lower(btrim("email")) AND char_length("email") > 0);

CREATE UNIQUE INDEX "users_email_lower_uidx"
  ON "users" (lower(btrim("email")));

-- Enforce non-negative failed login attempts and non-blank required user fields (FR-AC-01, FR-AC-06)
ALTER TABLE "users"
  ADD CONSTRAINT "users_failed_login_count_nonneg_chk"
  CHECK ("failed_login_count" >= 0);

ALTER TABLE "users"
  ADD CONSTRAINT "users_required_text_chk"
  CHECK (
    char_length(btrim("full_name")) > 0
    AND char_length(btrim("phone")) > 0
    AND char_length("password_hash") > 0
  );

-- Enforce valid session token hash and timestamp ordering (FR-AC-03, FR-AC-04)
ALTER TABLE "sessions"
  ADD CONSTRAINT "sessions_token_hash_nonempty_chk"
  CHECK (char_length("token_hash") > 0);

ALTER TABLE "sessions"
  ADD CONSTRAINT "sessions_expiry_bounds_chk"
  CHECK (
    "expires_at" >= "created_at"
    AND "renewable_until" >= "created_at"
  );

-- Speed up active-session lookups (sessions that have not been signed out) (FR-AC-05)
CREATE INDEX "sessions_active_user_idx"
  ON "sessions" ("user_id", "expires_at")
  WHERE "ended_at" IS NULL;
