"use client"

import { useSession } from "next-auth/react"
import { useEffect, useState, useCallback } from "react"
import { useParams, useRouter } from "next/navigation"
import PostForm from "@/components/postForm"
import PostList from "@/components/postList"

import type { GroupPost } from "@/lib/api"
import ChatBox from "@/components/chatbox"
import { Breadcrumb, BreadcrumbItem, BreadcrumbList, BreadcrumbPage } from "@/components/ui/breadcrumb"
import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { Check, X, HelpCircle, ChevronLeft, Users, CalendarDays } from "lucide-react" // Only Lucide icons are new imports
import type { GroupEvent } from "@/types/groups"
import { Group, Member, SearchUser, JoinRequest } from "@/types/groups"

export default function GroupPage() {
  const params = useParams()
  const groupId = params?.id as string
  const router = useRouter()
  const { data: session } = useSession()
  const userId = session?.user?.id || ""
  const [activeTab, setActiveTab] = useState<"posts" | "events" | "chat">("posts")

  const [group, setGroup] = useState<Group | null>(null)
  const [posts, setPosts] = useState<GroupPost[]>([])
  const [loading, setLoading] = useState(true)
  const [showMembersModal, setShowMembersModal] = useState(false)
  const [members, setMembers] = useState<Member[]>([])

  // For searching & inviting users
  const [searchTerm, setSearchTerm] = useState("")
  const [searchResults, setSearchResults] = useState<SearchUser[]>([])
  const [searchLoading, setSearchLoading] = useState(false)
  const [showEventModal, setShowEventModal] = useState(false)
  const [eventTitle, setEventTitle] = useState("")
  const [eventDescription, setEventDescription] = useState("")
  const [eventDateTime, setEventDateTime] = useState("")
  const [groupEvents, setGroupEvents] = useState<GroupEvent[]>([])
  const [joinRequests, setJoinRequests] = useState<JoinRequest[]>([])

  // Character limits for event form
  const TITLE_LIMIT = 30
  const DESCRIPTION_LIMIT = 500

  // Character counts and validation
  const titleCharCount = eventTitle.length
  const descriptionCharCount = eventDescription.length
  const isTitleOverLimit = titleCharCount > TITLE_LIMIT
  const isDescriptionOverLimit = descriptionCharCount > DESCRIPTION_LIMIT
  const titleCharsRemaining = TITLE_LIMIT - titleCharCount
  const descriptionCharsRemaining = DESCRIPTION_LIMIT - descriptionCharCount

  const isCreator = userId && members?.find(member =>
    member.id.toString() === userId && member.role === "creator"
  )

  const fetchGroupMembers = useCallback(async (id: string) => {
    try {
      const res = await fetch(`http://localhost:8080/api/groups/${id}/members`)
      if (!res.ok) throw new Error("Failed to fetch members")
      const data = await res.json()
      setMembers(data)
    } catch (err) {
      console.error("Error fetching members:", err)
    }
  }, [])

  const fetchGroupData = useCallback(
    async (id: string) => {
      try {
        const [groupRes, postsRes, membersRes] = await Promise.all([
          fetch(`http://localhost:8080/api/groups/${id}`),
          fetch(`http://localhost:8080/api/groups/${id}/postsFetch`),
          fetch(`http://localhost:8080/api/groups/${id}/members`),
        ])

        if (!groupRes.ok) {
          return (
            <div>Error fetching group</div>
          )
        }
        if (!postsRes.ok) throw new Error("Failed to fetch posts")
        if (!membersRes.ok) throw new Error("Failed to fetch members")

        const groupData = await groupRes.json()
        const postData = await postsRes.json()
        const membersData = await membersRes.json()

        setGroup(groupData)
        setPosts(Array.isArray(postData) ? postData : [])
        setMembers(Array.isArray(membersData) ? membersData : [])

        if (userId) {
          try {
            const [eventsRes, requestsRes] = await Promise.all([
              fetch(`http://localhost:8080/api/groups/${id}/events-with-responses`, {
                headers: {
                  "Content-Type": "application/json",
                  "X-User-ID": userId,
                },
              }),
              fetch(`http://localhost:8080/api/groups/${id}/requests`),
            ])

            if (eventsRes.ok) {
              const eventsData = await eventsRes.json()
              setGroupEvents(Array.isArray(eventsData) ? eventsData : [])
            }

            if (requestsRes.ok) {
              const requestsData = await requestsRes.json()
              setJoinRequests(Array.isArray(requestsData) ? requestsData : [])
            }
          } catch (error) {
            console.error("Error fetching authenticated data:", error)
            setGroupEvents([])
            setJoinRequests([])
          }
        } else {
          setGroupEvents([])
          setJoinRequests([])
        }
      } catch (error) {
        console.error("Error fetching group data:", error)
        setGroup(null)
        setPosts([])
        setMembers([])
        setGroupEvents([])
        setJoinRequests([])
      } finally {
        setLoading(false)
      }
    },
    [userId],
  )

  useEffect(() => {
    if (groupId) {
      fetchGroupData(groupId)
      fetchGroupMembers(groupId)
      setSearchResults([])
      setSearchTerm("")
    }
  }, [groupId, userId, fetchGroupData, fetchGroupMembers])

  const searchUsers = useCallback(async (query: string) => {
    setSearchLoading(true)
    try {
      const res = await fetch(`http://localhost:8080/api/groups/${groupId}/search?query=${encodeURIComponent(query)}`)
      if (!res.ok) throw new Error("Failed to search users")
      const data: SearchUser[] = await res.json()
      setSearchResults(data)
    } catch (err) {
      console.error(err)
    } finally {
      setSearchLoading(false)
    }
  }, [groupId])

  useEffect(() => {
    if (searchTerm.trim().length === 0) {
      setSearchResults([])
      return
    }

    const timeout = setTimeout(() => {
      searchUsers(searchTerm)
    }, 300)

    return () => clearTimeout(timeout)
  }, [searchTerm, searchUsers])

  async function handleInvite(userId: number) {
    try {
      const res = await fetch(`http://localhost:8080/api/groups/${groupId}/invite`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ userId }),
      })

      if (!res.ok) {
        const text = await res.text()
        alert(`Failed to send invite: ${text}`)
        return
      }

      setSearchResults((prev) => prev.map((user) => (user.id === userId ? { ...user, isInvited: true } : user)))
    } catch (error) {
      console.error(error)
      alert("Error sending invite")
    }
  }

  // Handle accepting JOIN REQUESTS (creator-only) - different from group invitations
  const handleAccept = async (targetUserId: number) => {
    await fetch(`http://localhost:8080/api/groups/${groupId}/requests/accept`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-User-ID": userId // Current user must be creator to accept requests
      },
      body: JSON.stringify({ userId: targetUserId }),
    })
    fetchGroupData(groupId)
  }

  // Handle rejecting JOIN REQUESTS (creator-only) - different from group invitations  
  const handleReject = async (targetUserId: number) => {
    await fetch(`http://localhost:8080/api/groups/${groupId}/requests/reject`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-User-ID": userId // Current user must be creator to reject requests
      },
      body: JSON.stringify({ userId: targetUserId }),
    })
    fetchGroupData(groupId)
  }

  const handleCreateEvent = async () => {
    if (!eventTitle.trim() || !eventDescription.trim() || !eventDateTime) {
      alert("Please fill in all fields.")
      return
    }

    if (isTitleOverLimit) {
      alert(`Event title exceeds character limit. Please reduce by ${Math.abs(titleCharsRemaining)} characters.`)
      return
    }

    if (isDescriptionOverLimit) {
      alert(`Event description exceeds character limit. Please reduce by ${Math.abs(descriptionCharsRemaining)} characters.`)
      return
    }

    try {
      const res = await fetch(`http://localhost:8080/api/groups/${groupId}/events`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-User-ID": String(userId),
        },
        body: JSON.stringify({
          title: eventTitle,
          description: eventDescription,
          event_time: eventDateTime,
        }),
      })

      if (!res.ok) {
        const errText = await res.text()
        throw new Error(errText)
      }

      setEventTitle("")
      setEventDescription("")
      setEventDateTime("")
      setShowEventModal(false)
      fetchGroupData(groupId)
    } catch (err: unknown) {
      console.error("Error creating event:", err)
      alert("Failed to create event: " + (err instanceof Error ? err.message : String(err)))
    }
  }

  if (loading) return <p className="p-6 text-center">Loading group data...</p>
  if (!group) return <p className="p-6 text-red-600 text-center">Group not found</p>

  return (
    <div className="flex flex-col h-screen bg-gray-50 dark:bg-gray-900 relative">
      {/* Header */}
      <header className="sticky top-0 z-50 flex h-16 shrink-0 items-center gap-2 border-b bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm px-4 shadow-sm">
        <SidebarTrigger className="-ml-1" />
        <Separator orientation="vertical" className="mr-2 h-4" />
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <button
                onClick={() => router.push("/groups")}
                className="flex items-center gap-1 text-gray-700 hover:text-blue-600 transition-colors duration-200"
              >
                <ChevronLeft className="h-4 w-4" />
                Groups
              </button>
            </BreadcrumbItem>
            <BreadcrumbItem>
              <BreadcrumbPage>{group.title}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </header>

      <main className="flex-1 overflow-auto p-4 sm:p-6 md:p-8 relative z-10">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Group Info and Action Buttons */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 animate-in fade-in slide-in-from-top-4 duration-500">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white break-words">{group.title}</h1>
            <p className="text-gray-500 text-sm break-words">{group.category}</p>
            <p className="mt-2 text-base text-gray-700 dark:text-gray-300 break-words">{group.description}</p>
            <div className="flex flex-col sm:flex-row gap-3 mt-4">
              <button
                onClick={() => setShowMembersModal(true)}
                className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-blue-600 text-white hover:bg-blue-700 h-10 px-4 py-2 w-full sm:w-auto"
              >
                <Users className="mr-2 h-4 w-4" /> View & Invite Members
              </button>

              <button
                onClick={() => setShowEventModal(true)}
                className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-transparent hover:bg-gray-100 hover:text-accent-foreground h-10 px-4 py-2 w-full sm:w-auto dark:hover:bg-gray-700"
              >
                <CalendarDays className="mr-2 h-4 w-4" /> Create Event
              </button>
            </div>
          </div>

          {/* Post Form */}
          {/* Post Form moved to Posts tab */}

          {/* Tabs Navigation */}
          <div className="flex space-x-2 sm:space-x-4 border-b border-gray-200 dark:border-gray-700 animate-in fade-in duration-500 delay-200">
            <button
              className={`px-4 py-2 rounded-t-lg font-semibold transition-colors duration-200 ${activeTab === "chat"
                ? "bg-blue-600 text-white hover:bg-blue-700"
                : "text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                }`}
              onClick={() => setActiveTab("chat")}
            >
              Chat
            </button>
            <button
              className={`px-4 py-2 rounded-t-lg font-semibold transition-colors duration-200 ${activeTab === "posts"
                ? "bg-blue-600 text-white hover:bg-blue-700"
                : "text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                }`}
              onClick={() => setActiveTab("posts")}
            >
              Posts
            </button>
            <button
              className={`px-4 py-2 rounded-t-lg font-semibold transition-colors duration-200 ${activeTab === "events"
                ? "bg-blue-600 text-white hover:bg-blue-700"
                : "text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                }`}
              onClick={() => setActiveTab("events")}
            >
              Events
            </button>
          </div>

          {/* Tab Content */}
          <div className="py-4 animate-in fade-in duration-500 delay-300">
            {activeTab === "chat" && (
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md h-[70vh] flex flex-col">
                <div className="flex-1 p-0">
                  <ChatBox selectedGroup={group.id} />
                </div>
              </div>
            )}
            {activeTab === "posts" && (
              <div>
                {/* Post Form */}
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 delay-100">
                  <PostForm showPrivacy={false} groupId={groupId} onPostCreated={() => fetchGroupData(groupId)} />
                </div>
                <PostList
                  posts={posts.map((post) => {
                    // Find the member data for this post's user
                    const member = members.find(m => m.id === post.user.id)
                    // Enrich post data with complete user information from members
                    return {
                      ...post,
                      user: {
                        ...post.user,
                        firstName: post.user.firstName || member?.firstName || "",
                        lastName: post.user.lastName || member?.lastName || "",
                      }
                    }
                  })}
                  isLoading={loading}
                  isGroupPost={true}
                  groupId={groupId ? groupId.toString() : undefined}
                />
              </div>
            )}
            {activeTab === "events" && (
              <div className="mt-4">
                {groupEvents.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No events have been created yet.</p>
                ) : (
                  <div className="grid gap-4">
                    {groupEvents.map((event: GroupEvent) => (
                      <div
                        key={event.id}
                        className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 animate-in fade-in slide-in-from-bottom-2 duration-300"
                      >
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white break-words overflow-wrap-anywhere hyphens-auto leading-relaxed">{event.title}</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400 break-words break-all whitespace-pre-wrap overflow-wrap-anywhere word-break-break-word hyphens-auto leading-relaxed max-w-full">{event.description}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          Event Time:{" "}
                          {new Date(event.event_time).toLocaleString("en-US", {
                            timeZone: "UTC",
                            weekday: "short",
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mt-4">
                          {event.response ? (
                            <p className="text-sm text-green-700 font-medium">
                              You responded: <strong>{event.response}</strong>
                            </p>
                          ) : (
                            <div className="flex flex-wrap gap-2">
                              {["going", "not going", "maybe"].map((option) => (
                                <button
                                  key={option}
                                  className={`inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 h-9 px-3 py-1 capitalize ${option === "going"
                                    ? "bg-green-500 text-white hover:bg-green-600"
                                    : option === "not going"
                                      ? "bg-red-500 text-white hover:bg-red-600"
                                      : "bg-yellow-500 text-white hover:bg-yellow-600"
                                    }`}
                                  onClick={async () => {
                                    try {
                                      const res = await fetch(`http://localhost:8080/api/events/${event.id}/respond`, {
                                        method: "POST",
                                        headers: {
                                          "Content-Type": "application/json",
                                          "X-User-ID": userId,
                                        },
                                        body: JSON.stringify({
                                          user_id: userId,
                                          response: option,
                                        }),
                                      })

                                      if (!res.ok) {
                                        const errText = await res.text()
                                        throw new Error(errText)
                                      }

                                      fetchGroupData(groupId)
                                    } catch (err: unknown) {
                                      console.error("Error submitting response:", err)
                                      alert("Failed to submit response: " + (err instanceof Error ? err.message : String(err)))
                                    }
                                  }}
                                >
                                  {option === "going" && <Check className="mr-1 h-4 w-4" />}
                                  {option === "not going" && <X className="mr-1 h-4 w-4" />}
                                  {option === "maybe" && <HelpCircle className="mr-1 h-4 w-4" />}
                                  {option}
                                </button>
                              ))}
                            </div>
                          )}
                          {event.responses_summary && (
                            <div className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                              <span className="flex items-center gap-1">
                                <Check className="h-4 w-4 text-green-600" /> Going: {event.responses_summary.going || 0}
                              </span>
                              <span className="flex items-center gap-1">
                                <X className="h-4 w-4 text-red-600" /> Not Going:{" "}
                                {event.responses_summary["not going"] || 0}
                              </span>
                              <span className="flex items-center gap-1">
                                <HelpCircle className="h-4 w-4 text-yellow-600" /> Maybe:{" "}
                                {event.responses_summary.maybe || 0}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Group Members Modal */}
          {showMembersModal && (
            <div className="fixed inset-0 bg-gray bg-opacity-30 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto animate-in zoom-in-95 slide-in-from-bottom-4 duration-300 border border-gray-200 dark:border-gray-700">
                {/* Modal Header */}
                <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-gray-700 dark:to-gray-600 rounded-t-2xl">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                        <Users className="h-5 w-5 text-white" />
                      </div>
                      <div>
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white">Group Members</h2>
                        <p className="text-sm text-gray-600 dark:text-gray-300">Manage members and invite new people</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setShowMembersModal(false)}
                      className="p-2 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-full transition-colors duration-200 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>
                </div>

                {/* Modal Content */}
                <div className="px-6 py-6 space-y-6">
                  {/* Search Input */}
                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
                      Invite New Members
                    </label>
                    <input
                      type="text"
                      placeholder="Search users to invite..."
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 transition-all duration-200"
                      value={searchTerm}
                      maxLength={30}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    {searchLoading && (
                      <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 text-sm">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                        Searching...
                      </div>
                    )}
                  </div>

                  {/* Search Results */}
                  {searchResults?.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300">Search Results</h4>
                      <div className="max-h-48 overflow-y-auto border border-gray-200 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-gray-700/50">
                        {searchResults.map((user) => (
                          <div
                            key={user.id}
                            className="flex justify-between items-center px-4 py-3 border-b border-gray-200 last:border-b-0 dark:border-gray-600 hover:bg-white dark:hover:bg-gray-700 transition-colors duration-200"
                          >
                            <div className="flex flex-col">
                              <span className="font-medium text-gray-800 dark:text-gray-200">
                                {user.firstName && user.lastName
                                  ? `${user.firstName} ${user.lastName}`
                                  : user.username}
                              </span>
                              {user.firstName && user.lastName && (
                                <span className="text-sm text-gray-500 dark:text-gray-400">@{user.username}</span>
                              )}
                            </div>
                            {user.isMember ? (
                              <span className="px-3 py-1 bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400 text-sm font-medium rounded-full">
                                Member
                              </span>
                            ) : user.isInvited ? (
                              <span className="px-3 py-1 bg-orange-100 text-orange-700 dark:bg-orange-900/20 dark:text-orange-400 text-sm font-medium rounded-full">
                                Invited
                              </span>
                            ) : (
                              <button
                                onClick={() => handleInvite(user.id)}
                                className="px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-lg transition-all duration-200 font-medium text-sm shadow-sm hover:shadow-md transform hover:-translate-y-0.5"
                                title="Invite user"
                              >
                                Invite
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Current Members */}
                  <div className="space-y-2">
                    <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300">Current Members ({members.length})</h4>
                    <div className="max-h-60 overflow-y-auto border border-gray-200 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-gray-700/50">
                      {members.map((member) => (
                        <div key={member.id} className="flex items-center justify-between px-4 py-3 border-b border-gray-200 last:border-b-0 dark:border-gray-600 hover:bg-white dark:hover:bg-gray-700 transition-colors duration-200">
                          <span className="font-medium text-gray-800 dark:text-gray-200">{member.username || `${member.firstName} ${member.lastName}`}</span>
                          {member.role === "creator" && (
                            <span className="px-3 py-1 bg-gradient-to-r from-yellow-400 to-orange-400 text-white text-xs font-bold rounded-full shadow-sm">
                              Admin
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Join Requests */}
                  {joinRequests.length > 0 && isCreator && (
                    <div className="space-y-2">
                      <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                        Join Requests ({joinRequests.length})
                      </h4>
                      <div className="space-y-3 border border-gray-200 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-gray-700/50 p-4">
                        {joinRequests.map((user) => (
                          <div
                            key={user.id}
                            className="flex items-center justify-between py-2 border-b border-gray-200 last:border-b-0 dark:border-gray-600"
                          >
                            <span className="font-medium text-gray-800 dark:text-gray-200">
                              {user.username || `${user.firstName} ${user.lastName}`}
                            </span>
                            <div className="flex gap-2">
                              <button
                                className="px-4 py-2 bg-green-500 text-white hover:bg-green-600 rounded-lg transition-all duration-200 font-medium text-sm shadow-sm hover:shadow-md transform hover:-translate-y-0.5"
                                onClick={() => handleAccept(user.id)}
                              >
                                Accept
                              </button>
                              <button
                                className="px-4 py-2 bg-red-500 text-white hover:bg-red-600 rounded-lg transition-all duration-200 font-medium text-sm shadow-sm hover:shadow-md transform hover:-translate-y-0.5"
                                onClick={() => handleReject(user.id)}
                              >
                                Reject
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Modal Footer */}
                <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50 rounded-b-2xl">
                  <div className="flex justify-end">
                    <button
                      onClick={() => setShowMembersModal(false)}
                      className="px-6 py-2.5 text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white font-medium rounded-xl border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-600 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-gray-400"
                    >
                      Close
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Create Event Modal */}
          {showEventModal && (
            <div className="fixed inset-0 bg-gray bg-opacity-30 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto animate-in zoom-in-95 slide-in-from-bottom-4 duration-300 border border-gray-200 dark:border-gray-700">
                {/* Modal Header */}
                <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-gray-700 dark:to-gray-600 rounded-t-2xl">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                        <CalendarDays className="h-5 w-5 text-white" />
                      </div>
                      <div>
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white">Create New Event</h2>
                        <p className="text-sm text-gray-600 dark:text-gray-300">Plan something exciting for your group</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setShowEventModal(false)}
                      className="p-2 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-full transition-colors duration-200 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>
                </div>

                {/* Modal Content */}
                <div className="px-6 py-6 space-y-6">
                  {/* Event Title */}
                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
                      Event Title <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="Enter a catchy title for your event"
                      value={eventTitle}
                      maxLength={31}
                      onChange={(e) => setEventTitle(e.target.value)}
                      className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 transition-all duration-200 dark:bg-gray-700 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 ${isTitleOverLimit
                        ? 'border-red-400 focus:ring-red-400 bg-red-50 dark:bg-red-900/20'
                        : 'border-gray-300 dark:border-gray-600 focus:ring-blue-500 focus:border-blue-500'
                        }`}
                    />
                    {/* Title Character Count */}
                    <div className="flex items-center justify-between">
                      <div className={`text-xs font-medium transition-colors ${isTitleOverLimit
                        ? 'text-red-500'
                        : titleCharsRemaining <= 5
                          ? 'text-yellow-500'
                          : 'text-gray-500 dark:text-gray-400'
                        }`}>
                        {titleCharCount > 0 && (
                          <>
                            {titleCharCount} / {TITLE_LIMIT} characters
                            {titleCharsRemaining < 0 && (
                              <span className="ml-1 font-semibold">
                                ({Math.abs(titleCharsRemaining)} over limit)
                              </span>
                            )}
                          </>
                        )}
                      </div>
                      {/* Progress Bar for Title */}
                      {titleCharCount > 0 && (
                        <div className="w-20 bg-gray-200 dark:bg-gray-600 rounded-full h-1.5">
                          <div
                            className={`h-1.5 rounded-full transition-all duration-300 ${isTitleOverLimit
                              ? 'bg-red-500'
                              : titleCharsRemaining <= 5
                                ? 'bg-yellow-500'
                                : 'bg-blue-500'
                              }`}
                            style={{
                              width: `${Math.min((titleCharCount / TITLE_LIMIT) * 100, 100)}%`
                            }}
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Event Description */}
                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
                      Description <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      placeholder="Describe your event in detail..."
                      value={eventDescription}
                      maxLength={501}
                      onChange={(e) => setEventDescription(e.target.value)}
                      className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 resize-none transition-all duration-200 dark:bg-gray-700 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 ${isDescriptionOverLimit
                        ? 'border-red-400 focus:ring-red-400 bg-red-50 dark:bg-red-900/20'
                        : 'border-gray-300 dark:border-gray-600 focus:ring-blue-500 focus:border-blue-500'
                        }`}
                      rows={4}
                    />
                    {/* Description Character Count */}
                    <div className="flex items-center justify-between">
                      <div className={`text-xs font-medium transition-colors ${isDescriptionOverLimit
                        ? 'text-red-500'
                        : descriptionCharsRemaining <= 50
                          ? 'text-yellow-500'
                          : 'text-gray-500 dark:text-gray-400'
                        }`}>
                        {descriptionCharCount > 0 && (
                          <>
                            {descriptionCharCount} / {DESCRIPTION_LIMIT} characters
                            {descriptionCharsRemaining < 0 && (
                              <span className="ml-1 font-semibold">
                                ({Math.abs(descriptionCharsRemaining)} over limit)
                              </span>
                            )}
                          </>
                        )}
                      </div>
                      {/* Progress Bar for Description */}
                      {descriptionCharCount > 0 && (
                        <div className="w-24 bg-gray-200 dark:bg-gray-600 rounded-full h-1.5">
                          <div
                            className={`h-1.5 rounded-full transition-all duration-300 ${isDescriptionOverLimit
                              ? 'bg-red-500'
                              : descriptionCharsRemaining <= 50
                                ? 'bg-yellow-500'
                                : 'bg-blue-500'
                              }`}
                            style={{
                              width: `${Math.min((descriptionCharCount / DESCRIPTION_LIMIT) * 100, 100)}%`
                            }}
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Event Date & Time */}
                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
                      Date & Time <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="datetime-local"
                      value={eventDateTime}
                      onChange={(e) => setEventDateTime(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all duration-200"
                    />
                  </div>
                </div>

                {/* Modal Footer */}
                <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50 rounded-b-2xl">
                  <div className="flex justify-end gap-3">
                    <button
                      onClick={() => setShowEventModal(false)}
                      className="px-6 py-2.5 text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white font-medium rounded-xl border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-600 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-gray-400"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleCreateEvent}
                      disabled={isTitleOverLimit || isDescriptionOverLimit || !eventTitle.trim() || !eventDescription.trim() || !eventDateTime}
                      className={`px-6 py-2.5 font-medium rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 ${isTitleOverLimit || isDescriptionOverLimit || !eventTitle.trim() || !eventDescription.trim() || !eventDateTime
                        ? 'bg-gray-300 dark:bg-gray-600 cursor-not-allowed text-gray-500 dark:text-gray-400'
                        : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 focus:ring-blue-500'
                        }`}
                    >
                      <div className="flex items-center gap-2">
                        <CalendarDays className="h-4 w-4" />
                        Create Event
                      </div>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}