-- 1. Create a new table without the 'cover' column
CREATE TABLE users_old (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    firstName TEXT NOT NULL,
    lastName TEXT NOT NULL,
    dob DATE NOT NULL,
    username TEXT UNIQUE,
    gender TEXT,
    about TEXT,
    profile_picture TEXT,
    is_private BOOLEAN DEFAULT FALSE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 2. Copy data from the current users table to the old structure
INSERT INTO users_old (id, email, password_hash, firstName, lastName, dob, username, gender, about, profile_picture, is_private, created_at)
SELECT id, email, password_hash, firstName, lastName, dob, username, gender, about, profile_picture, is_private, created_at
FROM users;

-- 3. Drop the current users table
DROP TABLE users;

-- 4. Rename the old one back to users
ALTER TABLE users_old RENAME TO users;
