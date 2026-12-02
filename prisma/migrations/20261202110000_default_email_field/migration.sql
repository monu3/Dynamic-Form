-- Remove per-submission notification email setting.
ALTER TABLE "forms" DROP COLUMN IF EXISTS "notifyEmail";

-- Every existing form gets one optional respondent email field if it has none.
UPDATE "forms" f
SET "fields" =
  COALESCE(f."fields", '[]'::jsonb) ||
  jsonb_build_array(
    jsonb_build_object(
      'id', 'email_' || substr(f."id", 1, 12),
      'type', 'email',
      'label', 'Email (optional)',
      'required', false,
      'ph', 'you@example.com'
    )
  )
WHERE NOT EXISTS (
  SELECT 1
  FROM jsonb_array_elements(COALESCE(f."fields", '[]'::jsonb)) AS field
  WHERE field->>'type' = 'email'
);
