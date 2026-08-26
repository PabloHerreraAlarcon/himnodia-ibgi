CREATE TABLE `event_song_assignments` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`event_song_id` integer NOT NULL,
	`role` text NOT NULL,
	`user_id` text NOT NULL,
	`position` integer DEFAULT 0 NOT NULL,
	FOREIGN KEY (`event_song_id`) REFERENCES `event_songs`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE restrict,
	CONSTRAINT "chk_event_song_assignments_role" CHECK("event_song_assignments"."role" IN ('piano','drums','bass','electric_guitar','acoustic_guitar','voice_1','voice_2','voice_3','voice_4'))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `idx_event_song_assignments_slot` ON `event_song_assignments` (`event_song_id`,`role`);--> statement-breakpoint
CREATE INDEX `idx_event_song_assignments_song` ON `event_song_assignments` (`event_song_id`);--> statement-breakpoint
CREATE INDEX `idx_event_song_assignments_user` ON `event_song_assignments` (`user_id`);--> statement-breakpoint
CREATE TABLE `event_song_settings` (
	`event_song_id` integer PRIMARY KEY NOT NULL,
	`voice_count` integer DEFAULT 1 NOT NULL,
	`override_instruments` integer DEFAULT false NOT NULL,
	FOREIGN KEY (`event_song_id`) REFERENCES `event_songs`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "chk_event_song_settings_voice_count" CHECK("event_song_settings"."voice_count" BETWEEN 1 AND 4),
	CONSTRAINT "chk_event_song_settings_override" CHECK("event_song_settings"."override_instruments" IN (0,1))
);
--> statement-breakpoint
ALTER TABLE `ministry_events` ADD `assignment_mode` text DEFAULT 'fixed' NOT NULL;--> statement-breakpoint
ALTER TABLE `users` ADD `musical_code` text;--> statement-breakpoint
ALTER TABLE `users` ADD `instruments` text;--> statement-breakpoint
CREATE UNIQUE INDEX `idx_users_musical_code` ON `users` (`musical_code`);