CREATE TABLE `contributors` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`display_name` text,
	`notes` text
);
--> statement-breakpoint
CREATE UNIQUE INDEX `idx_contributors_name` ON `contributors` (`name`);--> statement-breakpoint
CREATE TABLE `song_contributors` (
	`song_id` integer NOT NULL,
	`contributor_id` integer NOT NULL,
	`role` text NOT NULL,
	`position` integer DEFAULT 0 NOT NULL,
	PRIMARY KEY(`song_id`, `contributor_id`, `role`),
	FOREIGN KEY (`song_id`) REFERENCES `songs`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`contributor_id`) REFERENCES `contributors`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `song_themes` (
	`song_id` integer NOT NULL,
	`theme_id` integer NOT NULL,
	PRIMARY KEY(`song_id`, `theme_id`),
	FOREIGN KEY (`song_id`) REFERENCES `songs`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`theme_id`) REFERENCES `themes`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `themes` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`slug` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `idx_themes_name` ON `themes` (`name`);--> statement-breakpoint
CREATE UNIQUE INDEX `idx_themes_slug` ON `themes` (`slug`);--> statement-breakpoint
ALTER TABLE `songs` ADD `original_title` text;--> statement-breakpoint
ALTER TABLE `songs` ADD `year_written` integer;--> statement-breakpoint
ALTER TABLE `songs` ADD `translator` text;--> statement-breakpoint
ALTER TABLE `songs` ADD `history` text;--> statement-breakpoint
ALTER TABLE `songs` ADD `instrumentation` text;