CREATE TABLE `event_song_outcomes` (
	`event_song_id` integer PRIMARY KEY NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`recorded_by` text NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`event_song_id`) REFERENCES `event_songs`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`recorded_by`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE restrict,
	CONSTRAINT "chk_event_song_outcomes_status" CHECK("event_song_outcomes"."status" IN ('pending','performed','skipped'))
);
--> statement-breakpoint
CREATE INDEX `idx_event_song_outcomes_status` ON `event_song_outcomes` (`status`);