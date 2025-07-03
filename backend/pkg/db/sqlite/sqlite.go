package sqlite

import (
	"database/sql"
	"fmt"
	"log"

	"github.com/golang-migrate/migrate/v4"
	"github.com/golang-migrate/migrate/v4/database/sqlite3"
	"github.com/golang-migrate/migrate/v4/source/file"
	_ "github.com/mattn/go-sqlite3"
)

var DB *sql.DB

func InitDB() error {
	db, err := sql.Open("sqlite3", "./db/social_network.db")
	if err != nil {
		return fmt.Errorf("failed to open DB: %w", err)
	}

	if err := db.Ping(); err != nil {
		return fmt.Errorf("failed to ping DB: %w", err)
	}

	DB = db

	instance, err := sqlite3.WithInstance(DB, &sqlite3.Config{})
	if err != nil {
		return fmt.Errorf("failed to create migrate instance: %w", err)
	}

	fSrc, err := (&file.File{}).Open("./pkg/db/migrations")
	if err != nil {
		return fmt.Errorf("failed to open migration files: %w", err)
	}

	m, err := migrate.NewWithInstance("file", fSrc, "sqlite3", instance)
	if err != nil {
		return fmt.Errorf("failed to create migrate object: %w", err)
	}

	if err := m.Up(); err != nil && err != migrate.ErrNoChange {
		return fmt.Errorf("migration failed: %w", err)
	}

	log.Println("Database connection and migrations successful")
	return nil
}
