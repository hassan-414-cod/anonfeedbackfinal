// Deleting an account cascades to its reviews and messages. Keep the counters that those rows
// had bumped on other people's projects and rooms in step.
exports.up = async (knex) => {
  await knex.raw(`
    CREATE FUNCTION on_feedback_delete() RETURNS trigger LANGUAGE plpgsql AS $$
    BEGIN
      UPDATE projects
         SET upvotes        = upvotes   - (OLD.vote = 'up')::int,
             downvotes      = downvotes - (OLD.vote = 'down')::int,
             feedback_count = feedback_count - 1
       WHERE id = OLD.project_id;

      IF OLD.vote = 'up' THEN
        UPDATE profiles SET builder_score = GREATEST(builder_score - 1, 0)
         WHERE account_id = (SELECT owner_id FROM projects WHERE id = OLD.project_id);
      END IF;
      RETURN OLD;
    END $$`);
  await knex.raw("CREATE TRIGGER trg_feedback_delete AFTER DELETE ON feedback FOR EACH ROW EXECUTE FUNCTION on_feedback_delete()");

  await knex.raw(`
    CREATE FUNCTION on_message_delete() RETURNS trigger LANGUAGE plpgsql AS $$
    BEGIN
      UPDATE rooms
         SET message_count   = GREATEST(message_count - 1, 0),
             last_message_at = (SELECT max(created_at) FROM room_messages WHERE room_id = OLD.room_id)
       WHERE id = OLD.room_id;
      RETURN OLD;
    END $$`);
  await knex.raw("CREATE TRIGGER trg_message_delete AFTER DELETE ON room_messages FOR EACH ROW EXECUTE FUNCTION on_message_delete()");
};

exports.down = async (knex) => {
  await knex.raw("DROP TRIGGER IF EXISTS trg_message_delete ON room_messages");
  await knex.raw("DROP TRIGGER IF EXISTS trg_feedback_delete ON feedback");
  await knex.raw("DROP FUNCTION IF EXISTS on_message_delete()");
  await knex.raw("DROP FUNCTION IF EXISTS on_feedback_delete()");
};
