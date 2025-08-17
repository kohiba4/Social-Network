"use client";

import type React from "react";
import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { formatDistanceToNow } from "date-fns";
import {
  ChatBubbleLeftEllipsisIcon,
  HandThumbUpIcon,
} from "@heroicons/react/24/outline";
import { useSession } from "next-auth/react";

import {
  type Comment,
  createComment,
  fetchComments,
  likePost,
  likeGroupPost,
  createGroupPostComment,
} from "@/lib/api";

// The props that will be passed to Post component
interface PostPropsBase {
  id: number;
  content: string;
  image?: string | null;
  gif?: string | null;
  created_at: string;
  user: {
    id: number;
    username?: string;
    profileImage?: string;
    firstName: string;
    lastName: string;
  };
  likes: number;
  isGroupPost?: boolean;
}

// Type for regular post specific props
interface RegularPostProps extends PostPropsBase {
  isGroupPost?: false;
  privacy: "public" | "private" | "almost-private";
  groupId?: never;
}

// Type for group post specific props
interface GroupPostProps extends PostPropsBase {
  isGroupPost: true;
  groupId: string | number;
  privacy?: never;
}

type PostProps = RegularPostProps | GroupPostProps;

interface GroupPostResponse {
  id: number;
  likes: number;
}

export default function Post({
  id,
  content,
  image,
  gif,
  privacy,
  likes,
  created_at,
  user,
  isGroupPost,
  groupId,
}: PostProps) {
  const [likeCount, setLikeCount] = useState(likes);
  const [currentLikeState, setCurrentLikeState] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [showCommentInput, setShowCommentInput] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [showMediaInput, setShowMediaInput] = useState(false);
  const [media, setMedia] = useState<File | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [isLoadingComments, setIsLoadingComments] = useState(false);
  const [error, setError] = useState("");
  const [isLiking, setIsLiking] = useState(false);

  // Keep local like count in sync with props
  useEffect(() => {
    setLikeCount(likes);
  }, [likes]);

  // Handle animation when like state changes
  useEffect(() => {
    if (currentLikeState) {
      setIsAnimating(true);
      const timer = setTimeout(() => setIsAnimating(false), 600);
      return () => clearTimeout(timer);
    }
  }, [currentLikeState]);

  const { data: session } = useSession();
  const userId = session?.user?.id ?? "";

  const handleLike = async () => {
    if (isLiking) return;
    setIsLiking(true);

    try {
      const result = isGroupPost
        ? await likeGroupPost(id, Number(groupId), userId)
        : await likePost(id, userId);

      setCurrentLikeState(result.liked);

      if (isGroupPost) {
        // Fetch updated group post data
        const response = await fetch(
          `http://localhost:8080/api/groups/${groupId}/postsFetch`,
        );
        if (response.ok) {
          const posts = (await response.json()) as GroupPostResponse[];
          const updatedPost = posts.find((p) => p.id === id);
          if (updatedPost) {
            setLikeCount(updatedPost.likes);
          }
        }
      } else {
        // Handle regular post like count
        setLikeCount((prev) => (result.liked ? prev + 1 : prev - 1));
      }
    } catch (error) {
      console.error("Error liking post:", error);
    } finally {
      setIsLiking(false);
    }
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!userId) {
      setError("You have to login to submit a comment");
      return;
    }
    if (!commentText.trim()) {
      setError("Cannot submit an empty comment");
      return;
    }

    const formData = new FormData();
    formData.append("userId", userId);
    formData.append("postId", id.toString());
    formData.append("text", commentText);
    if (media) {
      formData.append("media", media);
    }

    try {
      if (isGroupPost && groupId) {
        await createGroupPostComment(formData, id);
      } else {
        await createComment(formData);
      }

      setCommentText("");
      setError("");
      setMedia(null);
      setShowMediaInput(false);
      await handleFetchComments();
    } catch (error) {
      console.error(
        "Error submitting comment:",
        error instanceof Error ? error.message : String(error),
      );
    }
  };

  const handleFetchComments = useCallback(async () => {
    setIsLoadingComments(true);
    try {
      const response = await fetchComments(id);
      setComments(response);
    } catch (error) {
      console.error(
        "Error fetching comments:",
        error instanceof Error ? error.message : String(error),
      );
    } finally {
      setIsLoadingComments(false);
    }
  }, [id]);

  useEffect(() => {
    if (showCommentInput) {
      handleFetchComments();
    }
  }, [showCommentInput, handleFetchComments]);

  const getDisplayName = (
    username?: string,
    firstName?: string,
    lastName?: string,
  ) => {
    if (username) return username;
    if (firstName || lastName) return `${firstName ?? ""} ${lastName ?? ""}`.trim();
    return "Unknown User";
  };

  return (
    <div className="border border-gray-200 bg-white dark:bg-gray-800 rounded-xl p-4 shadow-md mb-4 transition-all duration-300 hover:shadow-lg">
      {/* User info section */}
      <div className="flex items-center mb-4">
        <div className="h-10 w-10 rounded-full overflow-hidden mr-3 transition-transform duration-200 hover:scale-105">
          {user.profileImage ? (
            <Image
              src={"http://localhost:8080/" + user.profileImage}
              alt={`${getDisplayName(user.username, user.firstName, user.lastName)}'s profile`}
              width={40}
              height={40}
              style={{ objectFit: "cover" }}
              className="object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gray-300 dark:bg-gray-600 flex items-center justify-center">
              <span className="text-lg text-gray-600 dark:text-gray-300">
                {getDisplayName(user.username, user.firstName, user.lastName).charAt(0).toUpperCase()}
              </span>
            </div>
          )}
        </div>
        <div>
          <h3 className="font-semibold text-gray-900 dark:text-white">
            {getDisplayName(user.username, user.firstName, user.lastName)}
          </h3>
          <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
            <span>
              {formatDistanceToNow(new Date(created_at), { addSuffix: true })}
            </span>
            {!isGroupPost && privacy && (
              <>
                <span className="mx-1">•</span>
                <span className="capitalize">{privacy}</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Post content */}
      <p className="text-gray-800 dark:text-gray-200 mb-4 whitespace-pre-wrap break-words overflow-wrap-anywhere">
        {content}
      </p>

      {/* Media section */}
      {image && (
        <div className="mb-4 rounded-lg overflow-hidden transition-transform duration-300 hover:scale-[1.02]">
          <Image
            src={"http://localhost:8080" + image}
            alt="Post image"
            width={250}
            height={250}
            className="object-cover transition-transform duration-300"
          />
        </div>
      )}
      {gif && (
        <div className="mb-4 rounded-lg overflow-hidden transition-transform duration-300 hover:scale-[1.02]">
          <video controls className="w-full" src={gif} />
        </div>
      )}

      {/* Interactions */}
      <div className="flex items-start text-gray-500 dark:text-gray-400 gap-4">
        <button
          onClick={handleLike}
          className={`flex items-center hover:text-blue-500 transition-all duration-300 transform
            ${currentLikeState ? "text-blue-500" : ""}
            ${isAnimating ? "scale-110" : "scale-100"}
            ${isLiking ? "opacity-50" : ""}`}
          disabled={isLiking}
        >
          <HandThumbUpIcon
            className={`h-5 w-5 mr-1 transition-all duration-300 ${currentLikeState ? "text-blue-500" : ""}`}
          />
          <span
            className={`transition-all duration-300 ${currentLikeState ? "font-semibold" : ""}`}
          >
            {likeCount}
          </span>
        </button>

        <div className="flex-1">
          <button
            type="button"
            onClick={() => setShowCommentInput(!showCommentInput)}
            className="hover:text-blue-500 transition-all duration-300 transform hover:scale-105 flex items-center"
          >
            <span className="mr-1">
              {showCommentInput ? "Hide Comments" : "Comments"}
            </span>
            <ChatBubbleLeftEllipsisIcon
              className={`h-5 w-5 transition-transform duration-300 ${showCommentInput ? "rotate-180" : "rotate-0"}`}
            />
          </button>

          {/* Comments Section */}
          <div
            className={`transition-all duration-500 ease-in-out ${showCommentInput
                ? "max-h-[2000px] opacity-100 mt-4"
                : "max-h-0 opacity-0 mt-0"
              }`}
            style={{ overflow: showCommentInput ? "visible" : "hidden" }}
          >
            <div className="transform transition-transform duration-300 p-2">
              <form onSubmit={handleCommentSubmit}>
                <div className="space-y-4 p-1">
                  <button
                    type="button"
                    onClick={() => setShowMediaInput(!showMediaInput)}
                    className="hover:text-blue-500 transition-all duration-300 transform hover:scale-105"
                  >
                    {showMediaInput ? "Hide Media" : "Add Media"}
                  </button>

                  {/* Media Input with Animation */}
                  <div
                    className={`overflow-hidden transition-all duration-300 ease-in-out ${showMediaInput
                        ? "max-h-20 opacity-100"
                        : "max-h-0 opacity-0"
                      }`}
                  >
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          setMedia(e.target.files[0]);
                        }
                      }}
                      className="border p-2 rounded-lg w-full transition-all duration-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent mx-1"
                    />
                  </div>

                  <input
                    type="text"
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    maxLength={500}
                    placeholder="Write a comment..."
                    className="border p-2 rounded-lg w-full transition-all duration-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:scale-[1.02] mx-1 my-2"
                  />

                  {error && (
                    <p className="text-red-500 animate-pulse transition-all duration-300">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="bg-blue-500 text-white px-4 py-2 rounded-lg transition-all duration-300 transform hover:scale-105 hover:bg-blue-600 active:scale-95"
                  >
                    Submit Comment
                  </button>
                </div>
              </form>

              {/* Comments Display Section */}
              <div className="mt-6 border-t pt-4 px-2 transition-all duration-300">
                {isLoadingComments ? (
                  <div className="flex justify-center py-4">
                    <div className="text-gray-500 dark:text-gray-400 animate-pulse">
                      Loading comments...
                    </div>
                  </div>
                ) : comments && comments.length > 0 ? (
                  <div className="space-y-4">
                    <h4 className="font-semibold text-gray-900 dark:text-white transition-all duration-300">
                      Comments ({comments.length})
                    </h4>
                    {comments.map((comment, index) => (
                      <div
                        key={comment.id}
                        className={`flex items-start space-x-3 bg-gray-50 dark:bg-gray-700 rounded-lg p-3 m-1 transition-all duration-500 transform hover:scale-[1.02] hover:shadow-md`}
                        style={{
                          animationDelay: `${index * 100}ms`,
                          animation: showCommentInput
                            ? "slideInUp 0.5s ease-out forwards"
                            : "none",
                        }}
                      >
                        {/* Comment User Avatar */}
                        <div className="h-8 w-8 rounded-full overflow-hidden flex-shrink-0 transition-transform duration-200 hover:scale-110">
                          {comment.user?.profileImage ? (
                            <Image
                              src={
                                "http://localhost:8080/" +
                                comment.user.profileImage
                              }
                              alt={`${getDisplayName(
                                comment.user?.username,
                                comment.user?.firstName,
                                comment.user?.lastName,
                              )}'s profile`}
                              width={32}
                              height={32}
                              className="object-cover"
                            />
                          ) : (
                            <div className="w-full h-full bg-gray-300 dark:bg-gray-600 flex items-center justify-center">
                              <span className="text-sm text-gray-600 dark:text-gray-300">
                                {getDisplayName(
                                  comment.user?.username,
                                  comment.user?.firstName,
                                  comment.user?.lastName,
                                )
                                  .charAt(0)
                                  .toUpperCase()}
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Comment Content */}
                        <div className="flex-1 min-w-0 overflow-hidden">
                          <div className="flex items-center space-x-2 mb-1">
                            <span className="font-medium text-gray-900 dark:text-white text-sm break-words">
                              {getDisplayName(
                                comment.user?.username,
                                comment.user?.firstName,
                                comment.user?.lastName,
                              )}
                            </span>
                            <span className="text-xs text-gray-500 dark:text-gray-400 flex-shrink-0">
                              {formatDistanceToNow(
                                new Date(comment.createdAt),
                                { addSuffix: true },
                              )}
                            </span>
                          </div>
                          <p className="text-gray-800 dark:text-gray-200 text-sm whitespace-pre-wrap break-words overflow-wrap-anywhere hyphens-auto">
                            {comment.content}
                          </p>

                          {/* Comment Media */}
                          {comment.media && (
                            <div className="mt-2">
                              <Image
                                src={"http://localhost:8080" + comment.media}
                                alt="Comment media"
                                width={200}
                                height={150}
                                className="rounded-lg object-cover max-w-xs transition-transform duration-300 hover:scale-105"
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-4 text-gray-500 dark:text-gray-400 transition-all duration-300">
                    No comments yet. Be the first to comment!
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
