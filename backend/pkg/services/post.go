package services

import (
	"database/sql"
	"log"
	"social-network/backend/pkg/db/sqlite"
	"social-network/backend/pkg/models"
	"sort"

	"strings"
	"time"
)

func CreatePost(db *sql.DB, post models.PostResponse) error {
	query := `
    INSERT INTO posts (user_id, content, image, gif, privacy, created_at)
    VALUES (?, ?, ?, ?, ?, ?)`

	_, err := db.Exec(
		query,
		post.UserID, post.Content, post.Image, post.Gif, post.Privacy, time.Now(),
	)
	if err != nil {
		log.Printf("Error creating post: %v", err)
		return err
	}
	return nil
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

		// log.Print(user.ProfileImage)

		post.User = user
		posts = append(posts, post)
	}
	return posts, nil
}
func FetchUserPosts(userId string) ([]models.Post, error) {
	query := `
	SELECT p.id, p.user_id, p.content, p.privacy, p.image, p.gif,
		(SELECT COUNT(*) FROM likes_dislikes WHERE post_id = p.id AND is_like = 1) as likes,
		p.created_at,
		u.id, u.username, u.profile_picture
	FROM posts p
	INNER JOIN users u ON p.user_id = u.id
	WHERE p.privacy = 'public'
	ORDER BY p.created_at DESC
	`

	//query for private posts where we validate if the logged in user id exists in the followers table as a follower for the posts.id as following and is accepted as status
	query2 := `
	SELECT p.id, p.user_id, p.content, p.privacy, p.image, p.gif,
		(SELECT COUNT(*) FROM likes_dislikes WHERE post_id = p.id AND is_like = 1) as likes,
		p.created_at,
		u.id, u.username, u.profile_picture
	FROM posts p
	INNER JOIN users u ON p.user_id = u.id
	INNER JOIN followers f ON f.following_id = p.user_id
	WHERE p.privacy = 'private'
	AND f.follower_id = ?
	AND f.status = 'accepted'
	ORDER BY p.created_at DESC
	`

	//query for almost-private posts where we validate/select the posts if the logged in user id exists in the post_visibility for this post.id
	//then return all the posts in the models.posts normally sorted by created_at DESC
	query3 := `
	SELECT p.id, p.user_id, p.content, p.privacy, p.image, p.gif,
		(SELECT COUNT(*) FROM likes_dislikes WHERE post_id = p.id AND is_like = 1) as likes,
		p.created_at,
		u.id, u.username, u.profile_picture
	FROM posts p
	INNER JOIN users u ON p.user_id = u.id
	INNER JOIN post_visibility pv ON pv.post_id = p.id
	WHERE p.privacy = 'almost-private'
	AND pv.user_id = ?
	ORDER BY p.created_at DESC
	`

	rows, err := sqlite.DB.Query(query, userId)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	rows2, err := sqlite.DB.Query(query2, userId)
	if err != nil {
		return nil, err
	}
	defer rows2.Close()

	rows3, err := sqlite.DB.Query(query3, userId)
	if err != nil {
		return nil, err
	}
	defer rows3.Close()

	var posts []models.Post
	for rows.Next() {
		var post models.Post
		var user models.PostUser

		if err := rows.Scan(&post.ID, &post.UserID, &post.Content, &post.Privacy, &post.Image, &post.Gif, &post.Likes, &post.CreatedAt,
			&user.ID, &user.Username, &user.ProfileImage); err != nil {
			return nil, err
		}
		//strip the backend prefix from the image cuz we're serving it as /images/... only
		user.ProfileImage = strings.TrimPrefix(user.ProfileImage, "backend/pkg/db")
		log.Print("user pfp", user.ProfileImage)
		post.Image = strings.TrimPrefix(post.Image, "backend/pkg/db")
		log.Print("post image", post.Image)

		// log.Print(user.ProfileImage)

		post.User = user
		posts = append(posts, post)
	}

	for rows2.Next() {
		var post models.Post
		var user models.PostUser

		if err := rows2.Scan(&post.ID, &post.UserID, &post.Content, &post.Privacy, &post.Image, &post.Gif, &post.Likes, &post.CreatedAt,
			&user.ID, &user.Username, &user.ProfileImage); err != nil {
			return nil, err
		}
		//strip the backend prefix from the image cuz we're serving it as /images/... only
		user.ProfileImage = strings.TrimPrefix(user.ProfileImage, "backend/pkg/db")
		post.Image = strings.TrimPrefix(post.Image, "backend/pkg/db")


		// log.Print(user.ProfileImage)

		post.User = user
		posts = append(posts, post)
	}

	for rows3.Next() {
		var post models.Post
		var user models.PostUser

		if err := rows3.Scan(&post.ID, &post.UserID, &post.Content, &post.Privacy, &post.Image, &post.Gif, &post.Likes, &post.CreatedAt,
			&user.ID, &user.Username, &user.ProfileImage); err != nil {
			return nil, err
		}
		//strip the backend prefix from the image cuz we're serving it as /images/... only
		user.ProfileImage = strings.TrimPrefix(user.ProfileImage, "backend/pkg/db")
		post.Image = strings.TrimPrefix(post.Image, "backend/pkg/db")


		// log.Print(user.ProfileImage)

		post.User = user
		posts = append(posts, post)
	}

	// Sort all posts by created_at DESC
	sort.Slice(posts, func(i, j int) bool {
		return posts[i].CreatedAt.After(posts[j].CreatedAt)
	})

	return posts, nil
}

func FetchComments(db *sql.DB, postId string) ([]models.PostComment, error) {
	query := `
		SELECT c.id, c.post_id, c.user_id, c.content, c.image, c.created_at,
			u.username, u.profile_picture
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
		if err := rows.Scan(&comment.ID, &comment.PostID, &comment.UserID, &comment.Content, &comment.Media, &comment.CreatedAt, &user.Username, &user.ProfileImage); err != nil {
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
