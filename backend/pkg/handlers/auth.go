package handlers

import (
    "encoding/json"
    "net/http"
    "golang.org/x/crypto/bcrypt"
    "social-network/backend/pkg/models"
    "social-network/backend/pkg/db/sqlite"
    "log"
)

func LoginHandler(w http.ResponseWriter, r *http.Request) {
    var creds struct {
        Email    string `json:"email"`
        Password string `json:"password"`
    }
    if err := json.NewDecoder(r.Body).Decode(&creds); err != nil {
        http.Error(w, "Invalid request body", http.StatusBadRequest)
        log.Printf("Request body decode error: %v", err)
        return
    }

    user, err := models.GetUserByEmail(sqlite.DB, creds.Email)
    if err != nil {
        http.Error(w, "User not found", http.StatusUnauthorized)
        log.Printf("User lookup error: %v", err)
        return
    }

    if err := bcrypt.CompareHashAndPassword([]byte(user.PasswordHash), []byte(creds.Password)); err != nil {
        http.Error(w, "Invalid credentials", http.StatusUnauthorized)
        log.Printf("Password comparison error: %v", err)
        return
    }

    w.Header().Set("Content-Type", "application/json")
    json.NewEncoder(w).Encode(map[string]interface{}{
        "message": "Login successful",
        "user": map[string]interface{}{
            "id":        user.ID,
            "username":  user.Username,
            "email":     user.Email,
            "firstName": user.FirstName,
            "lastName":  user.LastName,
        },
    })
}

func RegisterHandler(w http.ResponseWriter, r *http.Request) {
    var newUser models.User
    if err := json.NewDecoder(r.Body).Decode(&newUser); err != nil {
        http.Error(w, "Invalid request body", http.StatusBadRequest)
        log.Printf("Request body decode error: %v", err)
        return
    }

    hashedPassword, err := bcrypt.GenerateFromPassword([]byte(newUser.PasswordHash), bcrypt.DefaultCost)
    if err != nil {
        http.Error(w, "Error hashing password", http.StatusInternalServerError)
        log.Printf("Password hashing error: %v", err)
        return
    }
    newUser.PasswordHash = string(hashedPassword)

    //pass the new user to the function which will insert it into the database
    err = models.CreateUser(sqlite.DB, &newUser)
    if err != nil {
        http.Error(w, "Error creating user", http.StatusInternalServerError)
        log.Printf("User creation error: %v", err)
        return
    }
    w.Header().Set("Content-Type", "application/json")
    json.NewEncoder(w).Encode(map[string]interface{}{
        "message": "User registered successfully",
        "user": map[string]interface{}{
            "id":        newUser.ID,
            "username":  newUser.Username,
            "email":     newUser.Email,
            "firstName": newUser.FirstName,
            "lastName":  newUser.LastName,
        },
    })
    log.Printf("User registered successfully: %s", newUser.Username)
}