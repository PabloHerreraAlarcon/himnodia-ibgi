CREATE TABLE `event_assignments` (
	`event_id` integer NOT NULL,
	`user_id` text NOT NULL,
	`role` text NOT NULL,
	`notes` text,
	`position` integer DEFAULT 0 NOT NULL,
	PRIMARY KEY(`event_id`, `user_id`, `role`),
	FOREIGN KEY (`event_id`) REFERENCES `ministry_events`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE restrict
);
--> statement-breakpoint
CREATE INDEX `idx_event_assignments_user_id` ON `event_assignments` (`user_id`);--> statement-breakpoint
CREATE TABLE `event_sections` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`event_id` integer NOT NULL,
	`kind` text DEFAULT 'custom' NOT NULL,
	`title` text NOT NULL,
	`starts_at` integer,
	`position` integer DEFAULT 0 NOT NULL,
	FOREIGN KEY (`event_id`) REFERENCES `ministry_events`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_event_sections_event_position` ON `event_sections` (`event_id`,`position`);--> statement-breakpoint
CREATE TABLE `event_songs` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`event_id` integer NOT NULL,
	`section_id` integer,
	`song_id` integer NOT NULL,
	`target_event_id` integer,
	`notes` text,
	`position` integer DEFAULT 0 NOT NULL,
	FOREIGN KEY (`event_id`) REFERENCES `ministry_events`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`section_id`) REFERENCES `event_sections`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`song_id`) REFERENCES `songs`(`id`) ON UPDATE no action ON DELETE restrict,
	FOREIGN KEY (`target_event_id`) REFERENCES `ministry_events`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `idx_event_songs_event_position` ON `event_songs` (`event_id`,`position`);--> statement-breakpoint
CREATE INDEX `idx_event_songs_section_position` ON `event_songs` (`section_id`,`position`);--> statement-breakpoint
CREATE INDEX `idx_event_songs_song_id` ON `event_songs` (`song_id`);--> statement-breakpoint
CREATE TABLE `ministry_events` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`kind` text NOT NULL,
	`title` text NOT NULL,
	`starts_at` integer NOT NULL,
	`ends_at` integer,
	`all_day` integer DEFAULT false NOT NULL,
	`location` text,
	`status` text DEFAULT 'draft' NOT NULL,
	`notes` text,
	`invite_all` integer DEFAULT false NOT NULL,
	`created_by` text NOT NULL,
	`created_at` integer NOT NULL,
	`updated_by` text,
	`updated_at` integer,
	`published_by` text,
	`published_at` integer,
	FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`updated_by`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`published_by`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `idx_ministry_events_starts_at` ON `ministry_events` (`starts_at`);--> statement-breakpoint
CREATE INDEX `idx_ministry_events_status_starts_at` ON `ministry_events` (`status`,`starts_at`);--> statement-breakpoint
CREATE TABLE `rehearsal_studies` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`rehearsal_id` integer NOT NULL,
	`title` text NOT NULL,
	`summary` text,
	`transcript` text,
	`form_url` text,
	`created_at` integer NOT NULL,
	`updated_at` integer,
	FOREIGN KEY (`rehearsal_id`) REFERENCES `ministry_events`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `idx_rehearsal_studies_rehearsal` ON `rehearsal_studies` (`rehearsal_id`);--> statement-breakpoint
CREATE TABLE `rehearsal_targets` (
	`rehearsal_id` integer NOT NULL,
	`target_event_id` integer NOT NULL,
	PRIMARY KEY(`rehearsal_id`, `target_event_id`),
	FOREIGN KEY (`rehearsal_id`) REFERENCES `ministry_events`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`target_event_id`) REFERENCES `ministry_events`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `study_materials` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`study_id` integer NOT NULL,
	`kind` text NOT NULL,
	`label` text NOT NULL,
	`external_url` text,
	`object_key` text,
	`mime_type` text,
	`position` integer DEFAULT 0 NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`study_id`) REFERENCES `rehearsal_studies`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_study_materials_study_position` ON `study_materials` (`study_id`,`position`);