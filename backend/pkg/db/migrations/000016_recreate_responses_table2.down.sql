-- 1. Rename the current table
ALTER TABLE group_events_responses RENAME TO group_events_responses_old;

-- 2. Recreate the old schema (remove 'maybe', re-add custom_message)
CREATE TABLE group_events_responses (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id        INTEGER NOT NULL,
    event_id       INTEGER NOT NULL,
    response       TEXT    NOT NULL
                   CHECK (response IN ('going','not going')),
    custom_message TEXT,
    created_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id)  REFERENCES users(id)         ON DELETE CASCADE,
    FOREIGN KEY (event_id) REFERENCES group_events(id)  ON DELETE CASCADE,
    UNIQUE(event_id, user_id)
);

-- 3. Copy back the data (custom_message will be NULL)
INSERT INTO group_events_responses (id, user_id, event_id, response, created_at)
SELECT id, user_id, event_id, response, created_at
  FROM group_events_responses_old;

-- 4. Drop the temporary table
DROP TABLE group_events_responses_old;