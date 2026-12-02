-- Forgot-password tokens
ALTER TABLE "users" ADD COLUMN "resetTokenHash" TEXT;
ALTER TABLE "users" ADD COLUMN "resetExpiresAt" TIMESTAMP(3);

CREATE INDEX "users_resetTokenHash_idx" ON "users"("resetTokenHash");
