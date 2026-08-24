CREATE TABLE `song_research_sources` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`song_id` integer NOT NULL,
	`title` text NOT NULL,
	`publisher` text,
	`url` text NOT NULL,
	`supports` text NOT NULL,
	`notes` text,
	`accessed_at` integer NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`song_id`) REFERENCES `songs`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_song_research_sources_song_id` ON `song_research_sources` (`song_id`);
