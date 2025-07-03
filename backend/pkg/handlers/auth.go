package handlers

import (
    "encoding/json"
    "fmt"
    "io"
    "net/http"
    "os"
    "path"
    "strings"
    "time"
    "golang.org/x/crypto/bcrypt"
    "social-network/backend/pkg/models"
    "social-network/backend/pkg/db/sqlite"
    "log"
)

func saveFile(file io.Reader, filename string) (string, error) {
    // Create the images directory if it doesn't exist
    imagesDir := "pkg/db/images"
    if err := os.MkdirAll(imagesDir, 0755); err != nil {
        return "", fmt.Errorf("failed to create images directory: %v", err)
    }

    // Generate unique filename
    ext := strings.ToLower(path.Ext(filename))
    if ext != ".jpg" && ext != ".jpeg" && ext != ".png" && ext != ".gif" {
        return "", fmt.Errorf("unsupported file type: %s", ext)
    }
    
    newFilename := fmt.Sprintf("%d%s", time.Now().UnixNano(), ext)
    filepath := path.Join(imagesDir, newFilename)

    // Create the destination file
    dst, err := os.Create(filepath)
    if err != nil {
        return "", fmt.Errorf("failed to create file: %v", err)
    }
    defer dst.Close()

    // Copy the uploaded file to the destination file
    if _, err := io.Copy(dst, file); err != nil {
        return "", fmt.Errorf("failed to write file: %v", err)
    }

    return filepath, nil
}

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
    // Parse the multipart form data with a max memory of 10MB
    if err := r.ParseMultipartForm(10 << 20); err != nil {
        http.Error(w, "Failed to parse form data", http.StatusBadRequest)
        log.Printf("Form parse error: %v", err)
        return
    }

    // Create new user from form data
    newUser := &models.User{
        Username:  r.FormValue("username"),
        FirstName: r.FormValue("firstName"),
        LastName:  r.FormValue("lastName"),
        Email:     r.FormValue("email"),
        Gender:    r.FormValue("gender"),
        Dob:      r.FormValue("dob"),
        About:    r.FormValue("about"),
    }

    // Handle password hashing
    password := r.FormValue("password")
    if password == "" {
        http.Error(w, "Password is required", http.StatusBadRequest)
        return
    }
    
    hashedPassword, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
    if err != nil {
        http.Error(w, "Error hashing password", http.StatusInternalServerError)
        log.Printf("Password hashing error: %v", err)
        return
    }
    newUser.PasswordHash = string(hashedPassword)

    // Handle optional profile picture
    file, header, err := r.FormFile("profileImage")
    if err != nil && err != http.ErrMissingFile {
        http.Error(w, "Error processing file upload", http.StatusBadRequest)
        log.Printf("File upload error: %v", err)
        return
    }

    if file != nil {
        defer file.Close()
        filepath, err := saveFile(file, header.Filename)
        if err != nil {
            http.Error(w, "Error saving file", http.StatusInternalServerError)
            log.Printf("File save error: %v", err)
            return
        }
        newUser.Pfp = filepath
    }

    // Create user in database
    if err := models.CreateUser(sqlite.DB, newUser); err != nil {
        http.Error(w, "Error creating user", http.StatusInternalServerError)
        log.Printf("User creation error: %v", err)
        return
    }

    // Send success response
    w.Header().Set("Content-Type", "application/json")
    json.NewEncoder(w).Encode(map[string]interface{}{
        "message": "User registered successfully",
        "user": map[string]interface{}{
            "id":        newUser.ID,
            "username":  newUser.Username,
            "email":     newUser.Email,
            "firstName": newUser.FirstName,
            "lastName":  newUser.LastName,
            "pfp":       newUser.Pfp,
        },
    })
    log.Printf("User registered successfully: %s", newUser.Username)
}
