-- Per-form background and layout settings
ALTER TABLE "forms" ADD COLUMN "theme" JSONB NOT NULL DEFAULT '{}';
