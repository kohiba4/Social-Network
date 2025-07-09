"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

interface Group {
  id: number;
  title: string;
  description: string;
  category: string;
}

interface GroupPost {
  id: number;
  content: string;
  image: string | null;
  gif: string | null;
  likes: number;
  created_at: string;
}

interface GroupMember {
  id: number;
  username: string;
  role: string;
}

export default function GroupPage() {
  const params = useParams();
  const groupId = params?.id as string;
  const router = useRouter();

  const [group, setGroup] = useState<Group | null>(null);
  const [posts, setPosts] = useState<GroupPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [showMembersModal, setShowMembersModal] = useState(false);
  const [members, setMembers] = useState<
    { id: number; username: string; role: string }[]
  >([]);

  useEffect(() => {
    if (groupId) {
      fetchGroupData(groupId);
      fetchGroupMembers(groupId);
    }
  }, [groupId]);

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
        fetch(`http://localhost:8080/api/groups/${id}/posts`),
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

      {/* Group Info */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold">{group.title}</h1>
        <p className="text-gray-500">{group.category}</p>
        <p className="mt-2 text-lg">{group.description}</p>
      </div>

      {/* View & Invite Members Button */}
      <button
        onClick={() => setShowMembersModal(true)}
        className="mb-6 bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition"
      >
        View & Invite Members
      </button>

      {/* Group Posts */}
      <div>
        <h2 className="text-2xl font-semibold mb-4">Posts</h2>
        {posts.length === 0 ? (
          <p>No posts yet in this group.</p>
        ) : (
          posts.map((post) => (
            <div
              key={post.id}
              className="border rounded-md shadow-sm p-4 mb-4 bg-white"
            >
              <p className="text-gray-800">{post.content}</p>
              {post.image && (
                <img
                  src={post.image}
                  alt="Post image"
                  className="mt-2 max-w-full rounded"
                />
              )}
              {post.gif && (
                <img
                  src={post.gif}
                  alt="Post gif"
                  className="mt-2 max-w-full rounded"
                />
              )}
              <p className="text-sm text-gray-500 mt-2">Likes: {post.likes}</p>
            </div>
          ))
        )}
      </div>

      {/* Group Members Modal */}
      {showMembersModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded shadow-lg w-full max-w-md">
            <h2 className="text-xl font-semibold mb-4">Group Members</h2>
            <ul className="space-y-2 max-h-60 overflow-y-auto">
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
            <div className="mt-6 text-right">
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
    </div>
  );
}
