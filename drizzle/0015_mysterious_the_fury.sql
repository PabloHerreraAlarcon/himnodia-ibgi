CREATE TABLE `event_attendance` (
	`event_id` integer NOT NULL,
	`user_id` text NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`recorded_by` text NOT NULL,
	`updated_at` integer NOT NULL,
	PRIMARY KEY(`event_id`, `user_id`),
	FOREIGN KEY (`event_id`) REFERENCES `ministry_events`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE restrict,
	FOREIGN KEY (`recorded_by`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE restrict,
	CONSTRAINT "chk_event_attendance_status" CHECK("event_attendance"."status" IN ('pending','present','late','absent','excused'))
);
--> statement-breakpoint
CREATE INDEX `idx_event_attendance_event_status` ON `event_attendance` (`event_id`,`status`);--> statement-breakpoint
CREATE INDEX `idx_event_attendance_user_event` ON `event_attendance` (`user_id`,`event_id`);