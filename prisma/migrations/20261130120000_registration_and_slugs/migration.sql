-- Admin registration details and human-readable public URLs

ALTER TABLE "users" ADD COLUMN "orgName" TEXT;
ALTER TABLE "users" ADD COLUMN "orgSlug" TEXT;
ALTER TABLE "users" ADD COLUMN "phone" TEXT;
ALTER TABLE "users" ADD COLUMN "termsVersion" TEXT;
ALTER TABLE "users" ADD COLUMN "termsAcceptedAt" TIMESTAMP(3);

-- Give existing accounts a stable, unique organization slug.
UPDATE "users"
SET "orgName" = "name",
    "orgSlug" =
      CASE
        WHEN trim(both '-' from regexp_replace(lower(split_part("email", '@', 1)), '[^a-z0-9]+', '-', 'g')) = ''
        THEN 'org' ELSE trim(both '-' from regexp_replace(lower(split_part("email", '@', 1)), '[^a-z0-9]+', '-', 'g'))
      END || '-' || lower(substr("id", length("id") - 3))
WHERE "role" = 'admin';

CREATE UNIQUE INDEX "users_orgSlug_key" ON "users"("orgSlug");

ALTER TABLE "forms" ADD COLUMN "slug" TEXT;

UPDATE "forms"
SET "slug" =
  CASE
    WHEN trim(both '-' from regexp_replace(lower("name"), '[^a-z0-9]+', '-', 'g')) = ''
    THEN 'form' ELSE trim(both '-' from regexp_replace(lower("name"), '[^a-z0-9]+', '-', 'g'))
  END || '-' || lower(substr("id", length("id") - 3));

CREATE UNIQUE INDEX "forms_ownerId_slug_key" ON "forms"("ownerId", "slug");
