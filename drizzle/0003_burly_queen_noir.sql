ALTER TABLE `resources` ADD `visibility` text DEFAULT 'private' NOT NULL;--> statement-breakpoint
ALTER TABLE `songs` ADD `director_notes` text;--> statement-breakpoint
ALTER TABLE `songs` ADD `requires_attention` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
UPDATE `users` SET `role` = 'coordinator' WHERE `role` = 'leader';
