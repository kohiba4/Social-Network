package services

import (
	"database/sql"
	"log"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/models"

	"strings"
	"time"
)

func CreatePost(db *sql.DB, post models.PostResponse) (int, error) {
	query := `
    INSERT INTO posts (user_id, content, image, gif, privacy, created_at)
    VALUES (?, ?, ?, ?, ?, ?)`

	result, err := db.Exec(
		query,
		post.UserID, post.Content, post.Image, post.Gif, post.Privacy, time.Now(),
	)
	if err != nil {
		log.Printf("Error creating post: %v", err)
		return 0, err
	}
	postID, err := result.LastInsertId()
	if err != nil {
		log.Printf("Error getting last insert id: %v", err)
		return 0, err
	}
	return int(postID), nil
}

func CreateComment(db *sql.DB, comment models.PostComment) error {
	query := `
	INSERT INTO comments (post_id, user_id, content, image, created_at)
	VALUES (?, ?, ?, ?, ?)`

	_, err := db.Exec(
		query,
		comment.PostID, comment.UserID, comment.Content, comment.Media, time.Now(),
	)
	if err != nil {
		log.Printf("Error creating comment: %v", err)
		return err
	}
	return nil
}

func FetchPosts() ([]models.Post, error) {
	query := `
	SELECT p.id, p.user_id, p.content, p.privacy, p.image, p.gif,
		   (SELECT COUNT(*) FROM likes_dislikes WHERE post_id = p.id AND is_like = 1) as likes,
		   p.created_at,
		   u.id, u.username, u.profile_picture
	FROM posts p
	INNER JOIN users u ON p.user_id = u.id
	ORDER BY p.created_at DESC
	`

	rows, err := sqlite.DB.Query(query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var posts []models.Post
	for rows.Next() {
		var post models.Post
		var user models.PostUser

		if err := rows.Scan(&post.ID, &post.UserID, &post.Content, &post.Privacy, &post.Image, &post.Gif, &post.Likes, &post.CreatedAt,
			&user.ID, &user.Username, &user.ProfileImage); err != nil {
			return nil, err
		}
		//strip the backend prefix from the image cuz we're serving it as /images/... only
		user.ProfileImage = strings.TrimPrefix(user.ProfileImage, "/backend/pkg/db")

		post.User = user
		posts = append(posts, post)
	}
	return posts, nil
}

func FetchUserPosts(userId string) ([]models.Post, error) {
	log.Printf("Fetching posts for user ID: %s", userId)

	// Single comprehensive query that handles all privacy levels
	query := `
	SELECT p.id, p.user_id, p.content, p.privacy, p.image, p.gif,
		   (SELECT COUNT(*) FROM likes_dislikes WHERE post_id = p.id AND is_like = 1) as likes,
		   p.created_at,
		   u.id, u.username, u.profile_picture, u.firstName, u.lastName
	FROM posts p
	INNER JOIN users u ON p.user_id = u.id
	WHERE 
		-- Public posts (visible to everyone)
		p.privacy = 'public'
		
		-- User's own posts (visible regardless of privacy)
		OR p.user_id = ?
		
		-- Almost-private posts where user is an accepted follower
		OR (p.privacy = 'almost-private' AND EXISTS (
			SELECT 1 FROM followers f 
			WHERE f.following_id = p.user_id 
			AND f.follower_id = ? 
			AND f.status = 'accepted'
		))
		
		-- Private posts where user is in the chosen list AND still a follower
		OR (p.privacy = 'private' AND EXISTS (
			SELECT 1 FROM post_visibility pv 
			INNER JOIN followers f
				ON f.following_id = p.user_id
				AND f.follower_id = pv.user_id
				AND f.status = 'accepted'
			WHERE pv.post_id = p.id 
			AND pv.user_id = ?
		))
	ORDER BY p.created_at DESC
	`

	rows, err := sqlite.DB.Query(query, userId, userId, userId)
	if err != nil {
		log.Printf("Error executing query: %v", err)
		return nil, err
	}
	defer rows.Close()

	var posts []models.Post
	for rows.Next() {
		var post models.Post
		var user models.PostUser

		if err := rows.Scan(
			&post.ID, &post.UserID, &post.Content, &post.Privacy, &post.Image, &post.Gif,
			&post.Likes, &post.CreatedAt,
			&user.ID, &user.Username, &user.ProfileImage, &user.FirstName, &user.LastName,
		); err != nil {
			log.Printf("Error scanning post: %v", err)
			return nil, err
		}

		// Strip the backend prefix from the image paths
		user.ProfileImage = strings.TrimPrefix(user.ProfileImage, "backend/pkg/db")
		post.Image = strings.TrimPrefix(post.Image, "backend/pkg/db")

		log.Printf("Found post: ID=%d, UserID=%d, Privacy=%s, Content=%.50s...",
			post.ID, post.UserID, post.Privacy, post.Content)

		post.User = user
		posts = append(posts, post)
	}

	log.Printf("Total posts found: %d", len(posts))
	return posts, nil
}

func FetchUserOwnPosts(userId string) ([]models.Post, error) {
	log.Printf("Fetching own posts for user ID: %s", userId)

	query := `
		SELECT p.id, p.user_id, p.content, p.privacy, p.image, p.gif,
			(SELECT COUNT(*) FROM likes_dislikes WHERE post_id = p.id AND is_like = 1) as likes,
			p.created_at,
			u.id, u.username, u.profile_picture
		FROM posts p
		INNER JOIN users u ON p.user_id = u.id
		WHERE p.user_id = ?
		ORDER BY p.created_at DESC
	`

	rows, err := sqlite.DB.Query(query, userId)
	if err != nil {
		log.Printf("Error executing query: %v", err)
		return nil, err
	}
	defer rows.Close()

	log.Printf("Executing query to fetch own posts for user ID: %s", userId)
	var posts []models.Post
	
	for rows.Next() {
		var post models.Post
		var user models.PostUser
		log.Printf("here")


		if err := rows.Scan(&post.ID, &post.UserID, &post.Content, &post.Privacy, &post.Image, &post.Gif, &post.Likes, &post.CreatedAt,
			&user.ID, &user.Username, &user.ProfileImage); err != nil {
			log.Printf("Error scanning post: %v", err)
			return nil, err
		}


		// Strip the backend prefix from the image paths
		user.ProfileImage = strings.TrimPrefix(user.ProfileImage, "backend/pkg/db")
		post.Image = strings.TrimPrefix(post.Image, "backend/pkg/db")

		log.Printf("Found post: ID=%d, UserID=%d, Privacy=%s, Content=%.50s...",
			post.ID, post.UserID, post.Privacy, post.Content)

		post.User = user
		posts = append(posts, post)
	}

	log.Printf("Total posts found: %d", len(posts))
	return posts, nil
}

func FetchComments(db *sql.DB, postId string) ([]models.PostComment, error) {
	query := `
		SELECT c.id, c.post_id, c.user_id, c.content, c.image, c.created_at,
			u.username, u.profile_picture, u.firstName, u.lastName
		FROM comments c
		JOIN users u ON c.user_id = u.id
		WHERE c.post_id = ?
		ORDER BY c.created_at DESC
	`
	rows, err := sqlite.DB.Query(query, postId)
	if err != nil {
		log.Printf("Error fetching comments for post %s: %v", postId, err)
		return nil, err
	}
	defer rows.Close()

	var comments []models.PostComment
	var user models.PostUser
	for rows.Next() {
		var comment models.PostComment
		if err := rows.Scan(&comment.ID, &comment.PostID, &comment.UserID, &comment.Content, &comment.Media, &comment.CreatedAt, &user.Username, &user.ProfileImage, &user.FirstName, &user.LastName); err != nil {
			log.Printf("Error scanning comment: %v", err)
			return nil, err
		}

		//strip the backend prefix from the image cuz we're serving it as /images/... only
		user.ProfileImage = strings.TrimPrefix(user.ProfileImage, "backend/pkg/db")
		comment.Media = strings.TrimPrefix(comment.Media, "backend/pkg/db")

		comment.User = user
		comments = append(comments, comment)
	}
	if err := rows.Err(); err != nil {
		log.Printf("Error iterating over comments: %v", err)
		return nil, err
	}
	return comments, nil
}

// New function to check if user has liked a post
func HasUserLikedPost(postId, userId string) (bool, error) {
	var isLike bool
	err := sqlite.DB.QueryRow("SELECT is_like FROM likes_dislikes WHERE post_id = ? AND user_id = ?", postId, userId).Scan(&isLike)
	if err != nil {
		if err == sql.ErrNoRows {
			return false, nil // User hasn't liked the post
		}
		return false, err
	}
	return isLike, nil
}
