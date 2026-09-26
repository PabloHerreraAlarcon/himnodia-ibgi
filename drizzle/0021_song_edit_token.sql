ALTER TABLE songs ADD COLUMN edit_token TEXT NOT NULL DEFAULT '';
-- Other song UPDATE routes also invalidate open editors without changing their payloads.
CREATE TRIGGER songs_invalidate_edit_token AFTER UPDATE ON songs
WHEN NEW.edit_token = OLD.edit_token
BEGIN
  UPDATE songs SET edit_token = lower(hex(randomblob(16))) WHERE id = NEW.id;
END;
