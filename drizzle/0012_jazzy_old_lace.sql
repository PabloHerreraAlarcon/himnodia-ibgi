CREATE INDEX IF NOT EXISTS `idx_audit_log_created_at` ON `audit_log` (`created_at`);--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `idx_audit_log_actor_created_at` ON `audit_log` (`actor_id`,`created_at`);--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `idx_audit_log_action_created_at` ON `audit_log` (`action`,`created_at`);--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `idx_audit_log_entity` ON `audit_log` (`entity_type`,`entity_id`);
