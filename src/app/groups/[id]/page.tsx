"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import PostForm from "@/components/postForm";
import PostList from "@/components/postList";

import { type GroupPost } from "@/lib/api";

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

  useEffect(() => {
    if (groupId) {
      fetchGroupData(groupId);
      fetchGroupMembers(groupId);
      setSearchResults([]);
      setSearchTerm("");
    }
  }, [groupId]);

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

  const fetchGroupMembers = async (id: string) => {
    try {
      const res = await fetch(`http://localhost:8080/api/groups/${id}/members`);
      if (!res.ok) throw new Error("Failed to fetch members");
      const data = await res.json();
      setMembers(data);
    } catch (err) {
      console.error("Error fetching members:", err);
    }
  };

  const fetchGroupData = async (id: string) => {
    try {
      const [groupRes, postsRes, membersRes] = await Promise.all([
        fetch(`http://localhost:8080/api/groups/${id}`),
        fetch(`http://localhost:8080/api/groups/${id}/postsFetch`),
        fetch(`http://localhost:8080/api/groups/${id}/members`),
      ]);

      if (!groupRes.ok || !postsRes.ok || !membersRes.ok) {
        throw new Error("Failed to fetch group, posts, or members");
      }

      const groupData = await groupRes.json();
      const postData = await postsRes.json();
      const membersData = await membersRes.json();

      setGroup(groupData);
      setPosts(Array.isArray(postData) ? postData : []);
      setMembers(Array.isArray(membersData) ? membersData : []);
    } catch (error) {
      console.error("Error fetching group data:", error);
      setGroup(null);
      setPosts([]);
      setMembers([]);
    } finally {
      setLoading(false);
    }
  };

  async function searchUsers(query: string) {
    setSearchLoading(true);
    try {
      const res = await fetch(
        `http://localhost:8080/api/groups/${groupId}/search?query=${encodeURIComponent(
          query
        )}`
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
        }
      );

      if (!res.ok) {
        const text = await res.text();
        alert(`Failed to send invite: ${text}`);
        return;
      }

      // Mark user as invited in UI
      setSearchResults((prev) =>
        prev.map((user) =>
          user.id === userId ? { ...user, isInvited: true } : user
        )
      );
    } catch (error) {
      console.error(error);
      alert("Error sending invite");
    }
  }

  if (loading) return <p className="p-6">Loading...</p>;
  if (!group) return <p className="p-6 text-red-600">Group not found</p>;

  return (
    <div className="p-6 max-w-4xl mx-auto">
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

      {/* Group Posts */}
      <div>
        <h2 className="text-2xl font-semibold mb-4">Posts</h2>
        <PostList
          posts={posts}
          isLoading={loading}
          likesMap={Object.fromEntries(
            posts.map((post) => [post.id, post.likes])
          )}
          isGroupPost={true}
          groupId={groupId ? groupId.toString() : undefined}
        />
      </div>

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
            {searchResults.length > 0 && (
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
              <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
                Create
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
