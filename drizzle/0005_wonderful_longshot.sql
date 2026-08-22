CREATE TABLE `app_meta` (
	`key` text PRIMARY KEY NOT NULL,
	`value` text NOT NULL
);
--> statement-breakpoint
ALTER TABLE `songs` ADD `updated_by` text REFERENCES users(id);--> statement-breakpoint
ALTER TABLE `songs` ADD `updated_at` integer;--> statement-breakpoint
ALTER TABLE `songs` ADD `deleted_by` text REFERENCES users(id);--> statement-breakpoint
ALTER TABLE `songs` ADD `deleted_at` integer;