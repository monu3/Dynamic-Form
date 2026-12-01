-- Admin email verification
ALTER TABLE "users" ADD COLUMN "emailVerified" BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE "users" ADD COLUMN "verifyTokenHash" TEXT;
ALTER TABLE "users" ADD COLUMN "verifyExpiresAt" TIMESTAMP(3);

CREATE INDEX "users_verifyTokenHash_idx" ON "users"("verifyTokenHash");
