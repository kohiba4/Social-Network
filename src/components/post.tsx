"use client"

import type React from "react"
import { useEffect, useState } from "react"
import Image from "next/image"
import { formatDistanceToNow } from "date-fns"
import { ChatBubbleLeftEllipsisIcon, HandThumbUpIcon, ShareIcon } from "@heroicons/react/24/outline"
import { useSession } from "next-auth/react"

import { type Post as PostType, type Comment, createComment, fetchComments, likePost } from "@/lib/api"

type PostProps = PostType & {
  likes: number // Override the likes from PostType
}

export default function Post({ id, content, image, gif, privacy, likes: initialLikes, created_at, user }: PostProps) {
  const [likeCount, setLikeCount] = useState(initialLikes || 0)
  const [showCommentInput, setShowCommentInput] = useState(false)
  const [commentText, setCommentText] = useState("")
  const [showMediaInput, setShowMediaInput] = useState(false)
  const [media, setMedia] = useState<File | null>(null)
  const [comments, setComments] = useState<Comment[]>([])
  const [isLoadingComments, setIsLoadingComments] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    setLikeCount(initialLikes || 0)
  }, [initialLikes])
  const [isLiking, setIsLiking] = useState(false)

  console.log("PostProps:", {
    id,
    content,
    image,
    gif,
    privacy,
    created_at,
    user,
  })

  const { data: session } = useSession()
  const userId = session?.user?.id! //! tells TS that userId will not be null or undefined (trust me)

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    //add error and validation

    console.log("Submitting comment:", commentText, "with media:", media, "id:", id, "userId:", userId)
    const formData = new FormData()
    formData.append("userId", userId)
    formData.append("postId", id.toString())
    formData.append("text", commentText)
    if (media) {
      formData.append("media", media)
    }
    if (!userId){
      setError("You have to login to submit a comment")
      return;
    }
    if (!commentText.trim()){
      setError("Cannot submit an empty comment")
      return;
    }

    try {
      await createComment(formData)

      setCommentText("")
      setError('')
      setMedia(null)
      setShowCommentInput(false)

      // Refresh comments after successful submission
      await handleFetchComments()

      console.log("Comment submitted successfully")
    } catch (error: any) {
      console.error("Error submitting comment:", error)
    }
  }

  const handleFetchComments = async () => {
    setIsLoadingComments(true)
    try {
      const response = await fetchComments(id)
      console.log("comment respone", response)
      setComments(response)
    } catch (error: any) {
      console.error("Error fetching comments:", error)
    } finally {
      setIsLoadingComments(false)
    }
  }

  // Fetch comments when the comment section is expanded
  useEffect(() => {
    if (showCommentInput) {
      handleFetchComments()
    }
  }, [showCommentInput, id])

  console.log("post image url ", image)
  console.log("user pfp", user.profileImage)
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-md mb-4">
      {/* User info section */}
      <div className="flex items-center mb-4">
        <div className="h-10 w-10 rounded-full overflow-hidden mr-3">
          {user.profileImage ? (
            <Image
              // hardcoded image, needs fixing
              // src="http://localhost:8080/images/1.gif"
              src= {"http://localhost:8080"+user.profileImage}
              alt={`${user.username}'s profile`}
              width={40}
              height={40}
              style={{
                  objectFit: 'cover', // cover, contain, none
              }}
              className="object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gray-300 dark:bg-gray-600 flex items-center justify-center">
              <span className="text-lg text-gray-600 dark:text-gray-300">{user.username.charAt(0).toUpperCase()}</span>
            </div>
          )}
        </div>
        <div>
          <h3 className="font-semibold text-gray-900 dark:text-white">{user.username}</h3>
          <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
            <span>{formatDistanceToNow(new Date(created_at), { addSuffix: true })} </span>
            <span className="mx-1">•</span>
            <span className="capitalize">{privacy}</span>
          </div>
        </div>
      </div>

      {/* Post content */}
      <p className="text-gray-800 dark:text-gray-200 mb-4 whitespace-pre-wrap">{content}</p>

      {/* Media section */}
      {image && (
        <div className="mb-4 rounded-lg overflow-hidden">
          <Image
            src={"http://localhost:8080"+image }
            alt="Post image"
            width={250}
            height={250}
            className="object-cover "
          />
        </div>
      )}
      {gif && (
        <div className="mb-4 rounded-lg overflow-hidden">
          <video controls className="w-full" src={gif} />
        </div>
      )}

      {/* interaction divs */}
      <div className="flex items-center text-gray-500 dark:text-gray-400 content-between gap-4">
        <button
          onClick={async () => {
            if (isLiking) return
            setIsLiking(true)
            try {
              const result = await likePost(id, userId)
              //incrementing and decrementing the count for the frontend
              setLikeCount((prev) => (result.liked ? prev + 1 : prev - 1))
            } catch (error) {
              console.error("Error liking post:", error)
            } finally {
              setIsLiking(false)
            }
          }}
          className="flex items-center hover:text-blue-500 transition-colors"
          disabled={isLiking}
        >
          <HandThumbUpIcon className={`h-5 w-5 mr-1 ${isLiking ? "opacity-50" : ""}`} />
          <span>{likeCount}</span>
        </button>
        <form onSubmit={handleCommentSubmit}>
          <button
            type="button"
            onClick={() => setShowCommentInput(!showCommentInput)}
            className="hover:text-blue-500 transition-colors"
          >
            {showCommentInput ? "Hide Comments" : "Comments"}
            <ChatBubbleLeftEllipsisIcon className="inline h-5 w-5 ml-1" />
          </button>
          {showCommentInput && (
            <div className="mt-2">
              <button
                type="button"
                onClick={() => setShowMediaInput(!showMediaInput)}
                className="hover:text-blue-500 transition-colors pb-2"
              >
                {showMediaInput ? "Hide Media" : "Add Media"}
              </button>
              {showMediaInput && (
                <div className="mt-2 pb-4">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        setMedia(e.target.files[0])
                        console.log("Media file selected:", e.target.files[0])
                      }
                    }}
                    className="border p-2 rounded-lg w-full"
                  />
                </div>
              )}
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Write a comment..."
                className="border p-2 rounded-lg w-full"
              />
              {error && <p className="text-red-500">{error}</p>}
              <button type="submit" className="mt-2 bg-blue-500 text-white px-4 py-2 rounded-lg">
                Submit Comment
              </button>

              {/* Comments Display Section */}
              <div className="mt-4 border-t pt-4">
                  {isLoadingComments ? (
                    <div className="flex justify-center py-4">
                      <div className="text-gray-500 dark:text-gray-400">Loading comments...</div>
                    </div>
                    //fix for null comments reading comments
                  ) : comments && comments.length > 0 ?  (
                    <div className="space-y-4">
                      <h4 className="font-semibold text-gray-900 dark:text-white">Comments ({comments.length})</h4>
                      {comments.map((comment) => (
                        console.log("comment user image",comment.user?.profileImage),
                        <div
                          key={comment.id}
                          className="flex items-start space-x-3 bg-gray-50 dark:bg-gray-700 rounded-lg p-3"
                        >
                          {/* Comment User Avatar */}
                          <div className="h-8 w-8 rounded-full overflow-hidden flex-shrink-0">
                            {comment.user?.profileImage ? (
                              <Image
                                src={"http://localhost:8080/"+comment.user.profileImage || "/placeholder.svg"}
                                alt={`${comment.user.username}'s profile`}
                                width={32}
                                height={32}
                                className="object-cover"
                              />
                            ) : (
                              <div className="w-full h-full bg-gray-300 dark:bg-gray-600 flex items-center justify-center">
                                <span className="text-sm text-gray-600 dark:text-gray-300">
                                  {comment.user?.username?.charAt(0).toUpperCase() || "U"}
                                </span>
                              </div>
                            )}
                          </div>

                          {/* Comment Content */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center space-x-2 mb-1">
                              <span className="font-medium text-gray-900 dark:text-white text-sm">
                                {comment.user?.username || "Unknown User"}
                              </span>
                              <span className="text-xs text-gray-500 dark:text-gray-400">
                                {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
                              </span>
                              
                              <span>
                                
                              </span>
                            </div>
                            <p className="text-gray-800 dark:text-gray-200 text-sm whitespace-pre-wrap">
                              {comment.content}
                            </p>

                            {/* Comment Media */}
                            {comment.media && (
                              <div className="mt-2">
                                <Image
                                  src={"http://localhost:8080/"+ comment.media || "/placeholder.svg"}
                                  alt="Comment media"
                                  width={200}
                                  height={150}
                                  className="rounded-lg object-cover max-w-xs"
                                />
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-4 text-gray-500 dark:text-gray-400">
                      No comments yet. Be the first to comment!
                    </div>
                  )}
                </div>
              </div>
          )}
        </form>
        <button className="hover:text-blue-500 transition-colors">
          <ShareIcon className="inline h-5 w-5 ml-1" />
        </button>
      </div>
    </div>
  )
}
