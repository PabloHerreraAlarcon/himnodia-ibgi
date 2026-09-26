-- Additive read index for the catalog's active-song queries.
-- Apply only during a reviewed maintenance window after a fresh D1 backup.
CREATE INDEX IF NOT EXISTS `idx_songs_active_title`
ON `songs` (`published`, `archived_at`, `deleted_at`, `title`, `id`);
