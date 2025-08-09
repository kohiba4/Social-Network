CREATE TABLE group_events_responses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    event_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    response TEXT NOT NULL CHECK (response IN ('going', 'not going')),
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (event_id) REFERENCES group_events(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE(event_id, user_id)
);

INSERT INTO group_events_responses (id, event_id, user_id, response, created_at)
SELECT id, event_id, user_id, response, created_at
FROM responses_new
WHERE response IN ('going', 'not going');

DROP TABLE responses_new;
