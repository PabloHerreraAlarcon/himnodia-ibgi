DROP INDEX `idx_users_musical_code`;--> statement-breakpoint
CREATE UNIQUE INDEX `idx_users_musical_code` ON `users` (lower(trim("musical_code")));