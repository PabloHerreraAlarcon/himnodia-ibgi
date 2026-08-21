-- Drive remains the source for manually linked documents. These links are
-- intentionally independent from Himnodia IBGI's private upload storage.
UPDATE `resources`
SET `object_key` = NULL,
    `external_url` = 'https://drive.google.com/file/d/1z8EfUL5chrhqudwzFoKTlEsW-jb7ONQM/view'
WHERE `song_id` = (SELECT `id` FROM `songs` WHERE lower(`title`) = lower('Maravillosa gracia') LIMIT 1)
  AND `label` = 'Acordes';
--> statement-breakpoint
UPDATE `resources`
SET `object_key` = NULL,
    `external_url` = 'https://drive.google.com/file/d/17IVQdzMTvxH95vfZf7iXAEcMWv0VYSzD/view'
WHERE `song_id` = (SELECT `id` FROM `songs` WHERE lower(`title`) = lower('Maravillosa gracia') LIMIT 1)
  AND `label` = 'Letra completa';
--> statement-breakpoint
UPDATE `resources`
SET `object_key` = NULL,
    `external_url` = 'https://drive.google.com/file/d/1RXq5po6G_tBFjmMKUHFb2wUwZsJJAAC-/view'
WHERE `song_id` = (SELECT `id` FROM `songs` WHERE lower(`title`) = lower('Maravillosa gracia') LIMIT 1)
  AND `label` = 'Partitura de mandolinas';
--> statement-breakpoint

INSERT INTO `resources` (`song_id`, `kind`, `label`, `object_key`, `external_url`, `mime_type`, `created_at`)
SELECT `id`, 'audio', 'Demo general', NULL, 'https://drive.google.com/file/d/1RMns-e7anjSlunIkqvdlIf1sLVND4Wbt/view', 'audio/mpeg', CAST(strftime('%s','now') AS INTEGER) * 1000
FROM `songs` WHERE lower(`title`) = lower('Maravillosa gracia')
  AND NOT EXISTS (SELECT 1 FROM `resources` WHERE `song_id` = `songs`.`id` AND `label` = 'Demo general');
--> statement-breakpoint
INSERT INTO `resources` (`song_id`, `kind`, `label`, `object_key`, `external_url`, `mime_type`, `created_at`)
SELECT `id`, 'audio', 'Mandolina · 2ª voz', NULL, 'https://drive.google.com/file/d/1gLap4gbuQkhDFo6QFuKyekQRR4Gzb9qP/view', 'audio/mpeg', CAST(strftime('%s','now') AS INTEGER) * 1000
FROM `songs` WHERE lower(`title`) = lower('Maravillosa gracia')
  AND NOT EXISTS (SELECT 1 FROM `resources` WHERE `song_id` = `songs`.`id` AND `label` = 'Mandolina · 2ª voz');
--> statement-breakpoint
INSERT INTO `resources` (`song_id`, `kind`, `label`, `object_key`, `external_url`, `mime_type`, `created_at`)
SELECT `id`, 'audio', 'Mandolina · 1ª grave', NULL, 'https://drive.google.com/file/d/1atp4570O2EtvPFBxvQcrNGWoXgXcX0Z7/view', 'audio/mpeg', CAST(strftime('%s','now') AS INTEGER) * 1000
FROM `songs` WHERE lower(`title`) = lower('Maravillosa gracia')
  AND NOT EXISTS (SELECT 1 FROM `resources` WHERE `song_id` = `songs`.`id` AND `label` = 'Mandolina · 1ª grave');
--> statement-breakpoint
INSERT INTO `resources` (`song_id`, `kind`, `label`, `object_key`, `external_url`, `mime_type`, `created_at`)
SELECT `id`, 'audio', 'Mandolina · 1ª aguda', NULL, 'https://drive.google.com/file/d/1y4NlhbIGW9NZdkj4sBbEqK2bcMLFpmf6/view', 'audio/mpeg', CAST(strftime('%s','now') AS INTEGER) * 1000
FROM `songs` WHERE lower(`title`) = lower('Maravillosa gracia')
  AND NOT EXISTS (SELECT 1 FROM `resources` WHERE `song_id` = `songs`.`id` AND `label` = 'Mandolina · 1ª aguda');
--> statement-breakpoint
INSERT INTO `resources` (`song_id`, `kind`, `label`, `object_key`, `external_url`, `mime_type`, `created_at`)
SELECT `id`, 'audio', 'Voz dama · 3ª voz', NULL, 'https://drive.google.com/file/d/1drgprdhslocLj1jS4U-I86pBoww6max4/view', 'audio/mpeg', CAST(strftime('%s','now') AS INTEGER) * 1000
FROM `songs` WHERE lower(`title`) = lower('Maravillosa gracia')
  AND NOT EXISTS (SELECT 1 FROM `resources` WHERE `song_id` = `songs`.`id` AND `label` = 'Voz dama · 3ª voz');
--> statement-breakpoint
INSERT INTO `resources` (`song_id`, `kind`, `label`, `object_key`, `external_url`, `mime_type`, `created_at`)
SELECT `id`, 'audio', 'Voz dama · 2ª voz', NULL, 'https://drive.google.com/file/d/1JXdlZ9__yHTsJGYQeZ6u7oiVyxjA2N3j/view', 'audio/mpeg', CAST(strftime('%s','now') AS INTEGER) * 1000
FROM `songs` WHERE lower(`title`) = lower('Maravillosa gracia')
  AND NOT EXISTS (SELECT 1 FROM `resources` WHERE `song_id` = `songs`.`id` AND `label` = 'Voz dama · 2ª voz');
--> statement-breakpoint
INSERT INTO `resources` (`song_id`, `kind`, `label`, `object_key`, `external_url`, `mime_type`, `created_at`)
SELECT `id`, 'audio', 'Voz dama · 1ª voz', NULL, 'https://drive.google.com/file/d/1NXll5Xn915DG1PJzO6GQgrQ50WNgkAzL/view', 'audio/mpeg', CAST(strftime('%s','now') AS INTEGER) * 1000
FROM `songs` WHERE lower(`title`) = lower('Maravillosa gracia')
  AND NOT EXISTS (SELECT 1 FROM `resources` WHERE `song_id` = `songs`.`id` AND `label` = 'Voz dama · 1ª voz');
--> statement-breakpoint
INSERT INTO `resources` (`song_id`, `kind`, `label`, `object_key`, `external_url`, `mime_type`, `created_at`)
SELECT `id`, 'audio', 'Voz varón', NULL, 'https://drive.google.com/file/d/1gPPr7KMc_wDEwjh7lVxVYaUciJBBSfQo/view', 'audio/mpeg', CAST(strftime('%s','now') AS INTEGER) * 1000
FROM `songs` WHERE lower(`title`) = lower('Maravillosa gracia')
  AND NOT EXISTS (SELECT 1 FROM `resources` WHERE `song_id` = `songs`.`id` AND `label` = 'Voz varón');
