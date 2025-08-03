-- This migration script recreates the group_events_responses table
-- keep in mind that the same name 'group_events_responses' is used for the new table
CREATE TABLE responses_new (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    event_id INTEGER NOT NULL,
    response TEXT NOT NULL,
    custom_message TEXT,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (event_id) REFERENCES group_events(id) ON DELETE CASCADE
    UNIQUE(event_id, user_id)
);

INSERT INTO responses_new (id, user_id, event_id, response, created_at)
SELECT id, user_id, event_id, response, created_at FROM group_events_responses;

DROP TABLE group_events_responses;
ALTER TABLE responses_new RENAME TO group_events_responses;
