CREATE TABLE `event_section_preset_items` (
	`preset_id` integer NOT NULL,
	`position` integer NOT NULL,
	`kind` text DEFAULT 'custom' NOT NULL,
	`title` text NOT NULL,
	PRIMARY KEY(`preset_id`, `position`),
	FOREIGN KEY (`preset_id`) REFERENCES `event_section_presets`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "chk_event_section_preset_items_position" CHECK("event_section_preset_items"."position" BETWEEN 0 AND 19)
);
--> statement-breakpoint
CREATE TABLE `event_section_presets` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`slot` integer NOT NULL,
	`name` text NOT NULL,
	`created_by` text NOT NULL,
	`created_at` integer NOT NULL,
	`updated_by` text,
	`updated_at` integer,
	FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE restrict,
	FOREIGN KEY (`updated_by`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE restrict,
	CONSTRAINT "chk_event_section_presets_slot" CHECK("event_section_presets"."slot" BETWEEN 1 AND 5)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `idx_event_section_presets_slot` ON `event_section_presets` (`slot`);--> statement-breakpoint
CREATE UNIQUE INDEX `idx_event_section_presets_name` ON `event_section_presets` (lower(trim("name")));