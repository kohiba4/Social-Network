-- 1. Rename the old table
ALTER TABLE group_events_responses RENAME TO group_events_responses_old;

-- 2. Create the new version (add 'maybe', remove custom_message)
CREATE TABLE group_events_responses (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id     INTEGER NOT NULL,
    event_id    INTEGER NOT NULL,
    response    TEXT    NOT NULL
                CHECK (response IN ('going','not going','maybe')),
    created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id)  REFERENCES users(id)         ON DELETE CASCADE,
    FOREIGN KEY (event_id) REFERENCES group_events(id)  ON DELETE CASCADE,
    UNIQUE(event_id, user_id)
);

-- 3. Copy data across (custom_message is dropped)
INSERT INTO group_events_responses (id, user_id, event_id, response, created_at)
SELECT id, user_id, event_id, response, created_at
  FROM group_events_responses_old;

-- 4. Remove the old table
DROP TABLE group_events_responses_old;