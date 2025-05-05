package main

import (
    "fmt"
    "log"
    "os"
    "social-network/backend/pkg/db/sqlite"
)

const (
    dbFilePath  = "./db/social_network.db"
    sqlFilePath = "./pkg/db/sqlite/db.sql"
    serverPort  = ":8080"
)

func initDatabase() error {
    sqlite.InitDB(dbFilePath)

    queries, err := os.ReadFile(sqlFilePath)
    if err != nil {
        return fmt.Errorf("failed to read SQL file: %w", err)
    }

    _, err = sqlite.DB.Exec(string(queries))
    if err != nil {
        return fmt.Errorf("failed to execute SQL queries: %w", err)
    }

    return nil
}

func main() {
    if err := initDatabase(); err != nil {
        log.Fatalf("Failed to initialize database: %v", err)
    }
    log.Println("Database initialized successfully!")

}
