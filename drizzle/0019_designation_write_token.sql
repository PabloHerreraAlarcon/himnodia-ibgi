-- Additive concurrency token. No assignment rows are rewritten.
ALTER TABLE ministry_events ADD COLUMN designation_write_token TEXT NOT NULL DEFAULT '';
