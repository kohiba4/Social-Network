-- 1. Rename the old table
ALTER TABLE group_invitations RENAME TO group_invitations_old;

-- 2. Create the new table with the updated CHECK
CREATE TABLE group_invitations (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id     INTEGER NOT NULL,
    group_id    INTEGER NOT NULL,
    status      TEXT
                CHECK (status IN ('pending','accepted','declined','requested'))
                NOT NULL DEFAULT 'pending',
    created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id)  REFERENCES users(id)  ON DELETE CASCADE,
    FOREIGN KEY (group_id) REFERENCES groups(id) ON DELETE CASCADE
);

-- 3. Copy the data across
INSERT INTO group_invitations (id, user_id, group_id, status, created_at)
  SELECT id, user_id, group_id, status, created_at
    FROM group_invitations_old;

-- 4. Drop the old table, rename new to original name
DROP TABLE group_invitations_old;