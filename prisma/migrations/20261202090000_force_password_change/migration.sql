-- Admins created or reset by a superuser must set their own password on first login.
ALTER TABLE "users" ADD COLUMN "mustChangePassword" BOOLEAN NOT NULL DEFAULT false;
