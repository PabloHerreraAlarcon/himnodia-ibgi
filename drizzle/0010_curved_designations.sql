ALTER TABLE `users` ADD COLUMN `musical_code` text;--> statement-breakpoint
ALTER TABLE `users` ADD COLUMN `instruments` text;--> statement-breakpoint
ALTER TABLE `ministry_events` ADD COLUMN `assignment_mode` text DEFAULT 'fixed' NOT NULL;--> statement-breakpoint
CREATE TABLE `event_song_assignments` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`event_song_id` integer NOT NULL,
	`role` text NOT NULL,
	`user_id` text NOT NULL,
	`position` integer DEFAULT 0 NOT NULL,
	FOREIGN KEY (`event_song_id`) REFERENCES `event_songs`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE restrict
);
--> statement-breakpoint
CREATE UNIQUE INDEX `idx_event_song_assignments_slot` ON `event_song_assignments` (`event_song_id`,`role`);--> statement-breakpoint
CREATE INDEX `idx_event_song_assignments_song` ON `event_song_assignments` (`event_song_id`);--> statement-breakpoint
CREATE INDEX `idx_event_song_assignments_user` ON `event_song_assignments` (`user_id`);--> statement-breakpoint
CREATE TABLE `event_song_settings` (
	`event_song_id` integer PRIMARY KEY NOT NULL,
	`voice_count` integer DEFAULT 4 NOT NULL,
	`override_instruments` integer DEFAULT 0 NOT NULL,
	FOREIGN KEY (`event_song_id`) REFERENCES `event_songs`(`id`) ON UPDATE no action ON DELETE cascade
);
