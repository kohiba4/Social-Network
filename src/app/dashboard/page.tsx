"use client"

import { useState, useEffect, useRef } from "react"
import PostList from "@/components/postList"
import PostForm from "@/components/postForm"
import { fetchUserPosts, type Post } from "@/lib/api"
import ScrollToTopButton from "@/components/ScrollButton"
import { useSession } from "next-auth/react"

export default function Page() {
  const [posts, setPosts] = useState<Post[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [postError, setPostError] = useState("")
  const scrollRef = useRef<HTMLDivElement>(null!) //! telling it it will start as null but will be assigned later

  const { data: session, status } = useSession()
  const userId = session?.user?.id

  useEffect(() => {
    if (status === "loading") return
    if (!userId) return
    loadPosts()
  }, [userId, status])

  const loadPosts = async () => {
    try {
      setIsLoading(true)
      setPostError("")

      console.log("userId in Page component:", userId)
      const fetchedPosts = await fetchUserPosts(userId!)
      console.log("Fetched posts in loadPosts:", fetchedPosts)

      setPosts(fetchedPosts)
    } catch (err: unknown) {
      setPostError(err instanceof Error ? err.message : "Failed to load posts")
    } finally {
      setIsLoading(false)
    }

    console.log("user session in loadPosts:", session)
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-2 sm:p-4 md:p-6">
      <div className="max-w-4xl mx-auto">
        {/* ref for the scroll */}
        <div ref={scrollRef} className="mb-6 sm:mb-8">
          <PostForm onPostCreated={loadPosts} />
        </div>

        {/* displaying all posts */}
        <div className="w-full">
          <PostList posts={posts} isLoading={isLoading} error={postError} />
        </div>

        <ScrollToTopButton targetRef={scrollRef} />
      </div>
    </div>
  )
}
