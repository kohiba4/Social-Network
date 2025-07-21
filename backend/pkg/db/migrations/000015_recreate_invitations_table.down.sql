ALTER TABLE group_invitations RENAME TO group_invitations_old;

CREATE TABLE group_invitations (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id     INTEGER NOT NULL,
    group_id    INTEGER NOT NULL,
    status      TEXT
                CHECK (status IN ('pending','accepted','declined'))
                NOT NULL DEFAULT 'pending',
    created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id)  REFERENCES users(id)  ON DELETE CASCADE,
    FOREIGN KEY (group_id) REFERENCES groups(id) ON DELETE CASCADE
);

INSERT INTO group_invitations (id, user_id, group_id, status, created_at)
  SELECT id, user_id, group_id, status, created_at
    FROM group_invitations_old;

DROP TABLE group_invitations_old;