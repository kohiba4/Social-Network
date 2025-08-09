"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import PostForm from "@/components/postForm";
import PostList from "@/components/postList";

import { type GroupPost } from "@/lib/api";
import ChatBox from "@/components/chatbox";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { GroupEvent } from "@/types/groups";

interface Group {
  id: number;
  title: string;
  description: string;
  category: string;
}

type Member = {
  id: number;
  username: string;
  role: string;
};

type SearchUser = {
  id: number;
  username: string;
  isMember: boolean;
  isInvited: boolean;
};

export default function GroupPage() {
  const params = useParams();
  const groupId = params?.id as string;
  const router = useRouter();
  const { data: session } = useSession();
  const userId = session?.user?.id || "";
  const [activeTab, setActiveTab] = useState<"posts" | "events" | "chat">(
    "posts",
  );

  const [group, setGroup] = useState<Group | null>(null);
  const [posts, setPosts] = useState<GroupPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [showMembersModal, setShowMembersModal] = useState(false);
  const [members, setMembers] = useState<Member[]>([]);

  // For searching & inviting users
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState<SearchUser[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [showEventModal, setShowEventModal] = useState(false);
  const [eventTitle, setEventTitle] = useState("");
  const [eventDescription, setEventDescription] = useState("");
  const [eventDateTime, setEventDateTime] = useState("");
  const [groupEvents, setGroupEvents] = useState<GroupEvent[]>([]);
  const [joinRequests, setJoinRequests] = useState<any[]>([]);

  useEffect(() => {
    if (groupId) {
      fetchGroupData(groupId);
      fetchGroupMembers(groupId);
      setSearchResults([]);
      setSearchTerm("");
    }
  }, [groupId, userId]); // Include userId so it refetches when session loads

  useEffect(() => {
    if (searchTerm.trim().length === 0) {
      setSearchResults([]);
      return;
    }

    // Debounce search for 300ms
    const timeout = setTimeout(() => {
      searchUsers(searchTerm);
    }, 300);

    return () => clearTimeout(timeout);
  }, [searchTerm]);

  const fetchGroupMembers = useCallback(async (id: string) => {
    try {
      const res = await fetch(`http://localhost:8080/api/groups/${id}/members`);
      if (!res.ok) throw new Error("Failed to fetch members");
      const data = await res.json();
      setMembers(data);
    } catch (err) {
      console.error("Error fetching members:", err);
    }
  }, []);

  const fetchGroupData = useCallback(async (id: string) => {
    try {
      // Always fetch group, posts, and members (these don't require auth)
      const [groupRes, postsRes, membersRes] = await Promise.all([
        fetch(`http://localhost:8080/api/groups/${id}`),
        fetch(`http://localhost:8080/api/groups/${id}/postsFetch`),
        fetch(`http://localhost:8080/api/groups/${id}/members`),
      ]);

      if (!groupRes.ok) throw new Error("Failed to fetch group");
      if (!postsRes.ok) throw new Error("Failed to fetch posts");
      if (!membersRes.ok) throw new Error("Failed to fetch members");

      const groupData = await groupRes.json();
      const postData = await postsRes.json();
      const membersData = await membersRes.json();

      setGroup(groupData);
      console.log("Fetched posts data:", postData);
      setPosts(Array.isArray(postData) ? postData : []);
      setMembers(Array.isArray(membersData) ? membersData : []);

      // Only fetch events and requests if we have a userId (authenticated)
      if (userId) {
        try {
          const [eventsRes, requestsRes] = await Promise.all([
            fetch(
              `http://localhost:8080/api/groups/${id}/events-with-responses`,
              {
                headers: {
                  "Content-Type": "application/json",
                  "X-User-ID": userId,
                },
              },
            ),
            fetch(`http://localhost:8080/api/groups/${id}/requests`),
          ]);

          if (eventsRes.ok) {
            
            const eventsData = await eventsRes.json();
            setGroupEvents(Array.isArray(eventsData) ? eventsData : []);
          }

          if (requestsRes.ok) {
            const requestsData = await requestsRes.json();
            setJoinRequests(Array.isArray(requestsData) ? requestsData : []);
          }
        } catch (error) {
          console.error("Error fetching authenticated data:", error);
          // Don't fail the whole page if authenticated endpoints fail
          setGroupEvents([]);
          setJoinRequests([]);
        }
      } else {
        // Set empty arrays if not authenticated
        setGroupEvents([]);
        setJoinRequests([]);
      }
    } catch (error) {
      console.error("Error fetching group data:", error);
      setGroup(null);
      setPosts([]);
      setMembers([]);
      setGroupEvents([]);
      setJoinRequests([]);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  async function searchUsers(query: string) {
    setSearchLoading(true);
    try {
      const res = await fetch(
        `http://localhost:8080/api/groups/${groupId}/search?query=${encodeURIComponent(
          query,
        )}`,
      );
      if (!res.ok) throw new Error("Failed to search users");
      const data: SearchUser[] = await res.json();
      setSearchResults(data);
    } catch (err) {
      console.error(err);
    } finally {
      setSearchLoading(false);
    }
  }

  async function handleInvite(userId: number) {
    try {
      const res = await fetch(
        `http://localhost:8080/api/groups/${groupId}/invite`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ userId }),
        },
      );

      if (!res.ok) {
        const text = await res.text();
        alert(`Failed to send invite: ${text}`);
        return;
      }

      // Mark user as invited in UI
      setSearchResults((prev) =>
        prev.map((user) =>
          user.id === userId ? { ...user, isInvited: true } : user,
        ),
      );
    } catch (error) {
      console.error(error);
      alert("Error sending invite");
    }
  }

  const handleAccept = async (userId: number) => {
    await fetch(`http://localhost:8080/api/groups/${groupId}/requests/accept`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId }),
    });
    fetchGroupData(groupId); // Refresh group data after accepting
  };

  const handleReject = async (userId: number) => {
    await fetch(`http://localhost:8080/api/groups/${groupId}/requests/reject`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId }),
    });
    fetchGroupData(groupId); // Refresh group data after rejecting
  };

  if (loading) return <p className="p-6">Loading...</p>;
  if (!group) return <p className="p-6 text-red-600">Group not found</p>;

  return (
    <div className="flex flex-col h-screen">
      {/* Header */}
      <header className="sticky top-0 z-50 flex h-16 shrink-0 items-center gap-2 border-b bg-white dark:bg-gray-900 px-4 rounded-b-xl shadow">
        <SidebarTrigger className="-ml-1" />
        <Separator orientation="vertical" className="mr-2 h-4" />
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbPage>Groups</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </header>

      <main className="flex-1 overflow-auto">
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-2 sm:p-4 md:p-6">
          <div className="max-w-4xl mx-auto">
            {/* Back Button */}
            <button
              onClick={() => router.push("/groups")}
              className="mb-4 px-4 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300 transition"
            >
              ← Back to All Groups
            </button>
            {/* Group Info and Button Container */}
            <div className="mb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h1 className="text-3xl font-bold">{group.title}</h1>
                <p className="text-gray-500">{group.category}</p>
                <p className="mt-2 text-lg">{group.description}</p>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setShowMembersModal(true)}
                  className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition"
                >
                  View & Invite Members
                </button>

                <button
                  onClick={() => setShowEventModal(true)}
                  className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition"
                >
                  + Create Event
                </button>
              </div>
            </div>
            <div className="w-full">
              <PostForm
                showPrivacy={false}
                groupId={groupId}
                onPostCreated={() => fetchGroupData(groupId)}
              ></PostForm>
            </div>
            {/* Tabs Navigation */}
            <div className="flex space-x-4 mb-6">
              <button
                className={`px-4 py-2 rounded-t-lg font-semibold ${activeTab === "chat"
                  ? "bg-blue-600 text-white"
                  : "bg-gray-200 text-gray-700"
                  }`}
                onClick={() => setActiveTab("chat")}
              >
                Chat
              </button>
              <button
                className={`px-4 py-2 rounded-t-lg font-semibold ${activeTab === "posts"
                  ? "bg-blue-600 text-white"
                  : "bg-gray-200 text-gray-700"
                  }`}
                onClick={() => setActiveTab("posts")}
              >
                Posts
              </button>
              <button
                className={`px-4 py-2 rounded-t-lg font-semibold ${activeTab === "events"
                  ? "bg-blue-600 text-white"
                  : "bg-gray-200 text-gray-700"
                  }`}
                onClick={() => setActiveTab("events")}
              >
                Events
              </button>
            </div>
            {/* Chat Tab */}
            {activeTab === "chat" && (
              <div>
                <h2 className="text-2xl font-semibold mb-4">Chat</h2>

                {/* Group chat box */}
                <ChatBox selectedGroup={group.id} />
              </div>
            )}
            {/* Posts Tab */}
            {activeTab === "posts" && (
              <div>
                <h2 className="text-2xl font-semibold mb-4">Posts</h2>
                <PostList
                  posts={posts}
                  isLoading={loading}
                  // likesMap={Object.fromEntries(
                  //   posts.map((post) => [post.id, post.likes])
                  // )}
                  isGroupPost={true}
                  groupId={groupId ? groupId.toString() : undefined}
                />
              </div>
            )}
            {/* Events Tab */}
            {activeTab === "events" && (
              <div className="mt-4">
                <h2 className="text-xl font-semibold mb-4">Group Events</h2>

                {groupEvents.length === 0 ? (
                  <p className="text-gray-500">No events have been created yet.</p>
                ) : (
                  <div className="space-y-6">
                    {groupEvents.map((event: GroupEvent) => (
                      <div
                        key={event.id}
                        className="border rounded-xl p-4 shadow-sm bg-white"
                      >
                        <div className="flex justify-between items-center">
                          <div>
                            <h3 className="text-lg font-bold">{event.title}</h3>
                            <p className="text-sm text-gray-600">
                              {event.description}
                            </p>
                            <p className="text-sm text-gray-500 mt-1">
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
                          </div>
                          <div>
                            {event.response ? (
                              <p className="text-sm text-green-700">
                                You responded: <strong>{event.response}</strong>
                              </p>
                            ) : (
                              <div className="space-x-2">
                                {["going", "not going", "maybe"].map((option) => (
                                  <button
                                    key={option}
                                    className={`px-3 py-1 rounded-full text-sm ${option === "going"
                                      ? "bg-green-500 text-white hover:bg-green-600"
                                      : option === "not going"
                                        ? "bg-red-500 text-white hover:bg-red-600"
                                        : "bg-yellow-500 text-white hover:bg-yellow-600"
                                      }`}
                                    onClick={async () => {
                                      try {
                                        const res = await fetch(
                                          `http://localhost:8080/api/events/${event.id}/respond`,
                                          {
                                            method: "POST",
                                            headers: {
                                              "Content-Type": "application/json",
                                              "X-User-ID": userId,
                                            },
                                            body: JSON.stringify({
                                              user_id: userId,
                                              response: option,
                                            }),
                                          },
                                        );

                                        if (!res.ok) {
                                          const errText = await res.text();
                                          throw new Error(errText);
                                        }

                                        fetchGroupData(groupId); // Refresh to get updated response
                                      } catch (err: any) {
                                        console.error(
                                          "Error submitting response:",
                                          err,
                                        );
                                        alert(
                                          "Failed to submit response: " +
                                          err.message,
                                        );
                                      }
                                    }}
                                  >
                                    {option.charAt(0).toUpperCase() +
                                      option.slice(1)}
                                  </button>
                                ))}
                              </div>
                            )}
                            {event.responses_summary && (
                              <div className="mt-2 text-sm text-gray-600">
                                ✅ Going: {event.responses_summary.going || 0} — ❌
                                Not Going:{" "}
                                {event.responses_summary["not going"] || 0} — 🤔
                                Maybe: {event.responses_summary.maybe || 0}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
            {/* Group Members Modal */}
            {showMembersModal && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                <div className="bg-white p-6 rounded shadow-lg w-full max-w-md max-h-[80vh] overflow-auto">
                  <h2 className="text-xl font-semibold mb-4">Group Members</h2>

                  {/* Search bar for inviting users */}
                  <input
                    type="text"
                    placeholder="Search users to invite..."
                    className="w-full mb-4 p-2 border rounded"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />

                  {/* Search results */}
                  {searchLoading && (
                    <p className="mb-2 text-gray-600">Searching...</p>
                  )}
                  {searchResults?.length > 0 && (
                    <ul className="mb-4 max-h-40 overflow-y-auto border rounded">
                      {searchResults.map((user) => (
                        <li
                          key={user.id}
                          className="flex justify-between items-center px-3 py-2 border-b last:border-b-0"
                        >
                          <span>{user.username}</span>
                          {user.isMember ? null : user.isInvited ? (
                            <button
                              disabled
                              className="text-orange-500 cursor-not-allowed select-none"
                              title="Invite pending"
                            >
                              Invited
                            </button>
                          ) : (
                            <button
                              onClick={() => handleInvite(user.id)}
                              className="text-blue-500 hover:text-orange-500 transition"
                              title="Invite user"
                            >
                              Invite
                            </button>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}

                  {/* Members list */}
                  <ul className="space-y-2 max-h-60 overflow-y-auto border-t pt-2">
                    {members.map((member) => (
                      <li key={member.id} className="text-gray-800">
                        {member.username}
                        {member.role === "creator" && (
                          <span className="ml-2 px-2 py-0.5 bg-yellow-200 text-yellow-800 text-xs rounded">
                            Admin
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>

                  {joinRequests.length > 0 && (
                    <div className="mt-6">
                      <h2 className="text-lg font-bold">Join Requests</h2>
                      <ul>
                        {joinRequests.map((user) => (
                          <li
                            key={user.id}
                            className="flex items-center justify-between py-2 border-b"
                          >
                            <span>{user.username}</span>
                            <div className="flex gap-2">
                              <button
                                className="px-3 py-1 bg-green-500 text-white rounded"
                                onClick={() => handleAccept(user.id)}
                              >
                                Accept
                              </button>
                              <button
                                className="px-3 py-1 bg-red-500 text-white rounded"
                                onClick={() => handleReject(user.id)}
                              >
                                Reject
                              </button>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="mt-6 flex justify-between">
                    <button
                      onClick={() => setShowMembersModal(false)}
                      className="px-4 py-2 bg-gray-300 hover:bg-gray-400 rounded"
                    >
                      Close
                    </button>
                  </div>
                </div>
              </div>
            )}
            {showEventModal && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                <div className="bg-white p-6 rounded-xl w-full max-w-md">
                  <h2 className="text-xl font-bold mb-4">Create New Event</h2>

                  <input
                    type="text"
                    placeholder="Event Title"
                    value={eventTitle}
                    onChange={(e) => setEventTitle(e.target.value)}
                    className="w-full mb-2 border px-2 py-1 rounded"
                  />

                  <textarea
                    placeholder="Description"
                    value={eventDescription}
                    onChange={(e) => setEventDescription(e.target.value)}
                    className="w-full mb-2 border px-2 py-1 rounded"
                  />

                  <input
                    type="datetime-local"
                    value={eventDateTime}
                    onChange={(e) => setEventDateTime(e.target.value)}
                    className="w-full mb-4 border px-2 py-1 rounded"
                  />

                  <div className="flex justify-end gap-2">
                    <button
                      onClick={() => setShowEventModal(false)}
                      className="text-gray-500"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={async () => {
                        if (!eventTitle || !eventDescription || !eventDateTime) {
                          alert("Please fill in all fields.");
                          return;
                        }

                        try {
                          const res = await fetch(
                            `http://localhost:8080/api/groups/${groupId}/events`,
                            {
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
                            },
                          );

                          if (!res.ok) {
                            const errText = await res.text();
                            throw new Error(errText);
                          }

                          // Success: clear fields, close modal
                          setEventTitle("");
                          setEventDescription("");
                          setEventDateTime("");
                          setShowEventModal(false);

                          // Optional: reload group data or events
                          fetchGroupData(groupId);
                        } catch (err: any) {
                          console.error("Error creating event:", err);
                          alert("Failed to create event: " + err.message);
                        }
                      }}
                      className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                    >
                      Create
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
