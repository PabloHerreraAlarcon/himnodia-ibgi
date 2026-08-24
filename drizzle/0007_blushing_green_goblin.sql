ALTER TABLE `songs` ADD `time_signature` text;--> statement-breakpoint
ALTER TABLE `songs` ADD `archived_by` text REFERENCES users(id);--> statement-breakpoint
ALTER TABLE `songs` ADD `archived_at` integer;--> statement-breakpoint
ALTER TABLE `songs` ADD `archive_reason` text;--> statement-breakpoint
CREATE INDEX `idx_songs_archived_at_created_at` ON `songs` (`archived_at`,`created_at`);
