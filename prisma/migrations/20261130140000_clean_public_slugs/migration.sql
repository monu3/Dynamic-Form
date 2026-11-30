-- Prefer clean /organization/form URLs where they are still unique.
UPDATE "users" u
SET "orgSlug" = v.slug
FROM (
  SELECT id,
         trim(both '-' from regexp_replace(lower(split_part(email, '@', 1)), '[^a-z0-9]+', '-', 'g')) AS slug
  FROM "users"
  WHERE role = 'admin'
) v
WHERE u.id = v.id
  AND v.slug <> ''
  AND NOT EXISTS (
    SELECT 1 FROM "users" x WHERE x."orgSlug" = v.slug AND x.id <> u.id
  );

UPDATE "forms" f
SET "slug" = v.slug
FROM (
  SELECT id,
         "ownerId",
         trim(both '-' from regexp_replace(lower(name), '[^a-z0-9]+', '-', 'g')) AS slug
  FROM "forms"
) v
WHERE f.id = v.id
  AND v.slug <> ''
  AND NOT EXISTS (
    SELECT 1 FROM "forms" x
    WHERE x."ownerId" = v."ownerId" AND x."slug" = v.slug AND x.id <> f.id
  );
