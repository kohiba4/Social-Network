"use client";

import { useSession } from "next-auth/react";
import { useState, useEffect } from "react";
import Link from "next/link";

interface Group {
  id: number;
  title: string;
  description: string;
  category: string;
}

export default function Page() {
  const { data: session } = useSession();
  const userId = session?.user?.id || "";

  const [groups, setGroups] = useState<Group[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("General Discussion");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (session) {
      fetchGroups();
    } else {
      setGroups([]); // Clear groups if logged out
    }
  }, [session]);

  const fetchGroups = async () => {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:8080/api/groups");
      if (!res.ok) throw new Error("Failed to fetch groups");
      const data = await res.json();
      setGroups(data);
    } catch (err) {
      console.error("Failed to fetch groups", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateGroup = async () => {
    if (!userId) {
      alert("You must be logged in to create a group");
      return;
    }

    const res = await fetch("http://localhost:8080/api/groups", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title,
        description,
        creator_id: userId,
        category,
      }),
    });

    const data = await res.json();

    if (res.ok) {
      setMessage("Group created successfully!");
      setShowForm(false);
      setTitle("");
      setDescription("");
      setCategory("General Discussion");
      fetchGroups(); // Refresh the group list
    } else {
      setMessage(data.error || "Something went wrong");
    }
  };

  if (!session) {
    return (
      <div className="p-6 text-center text-gray-500">
        Please sign in to view groups.
      </div>
    );
  }

  if (loading) {
    return <p className="p-6 text-center">Loading groups...</p>;
  }

  return (
    <div className="flex gap-8 p-6">
      {/* LEFT: All Groups */}
      <div className="flex-1">
        <h1 className="text-2xl font-bold mb-4">Groups</h1>
        {groups.length === 0 ? (
          <p>No groups available.</p>
        ) : (
          <div className="space-y-4">
            {groups.map((group) => (
              <div
                key={group.id}
                className="flex justify-between items-start border rounded px-4 py-3 shadow-sm bg-white"
              >
                <div>
                  <h2 className="text-lg font-semibold">{group.title}</h2>
                  <p className="text-sm text-gray-500">{group.category}</p>
                  <p className="text-gray-700 mt-1">{group.description}</p>
                </div>
                <div className="ml-4 mt-1">
                  <Link href={`/groups/${group.id}`}>
                    <button className="bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700 text-sm">
                      View
                    </button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* RIGHT: Create Group Form */}
      <div className="w-full max-w-sm">
        <button
          onClick={() => setShowForm(!showForm)}
          className="mb-4 bg-blue-600 text-white px-4 py-2 rounded w-full"
        >
          {showForm ? "Cancel" : "Create Group"}
        </button>

        {showForm && (
          <div className="space-y-4">
            <input
              className="w-full p-2 border rounded"
              placeholder="Group Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <textarea
              className="w-full p-2 border rounded"
              placeholder="Group Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <select
              className="w-full p-2 border rounded"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="General Discussion">General Discussion</option>
              <option value="Technology">Technology</option>
              <option value="Sports">Sports</option>
              <option value="Music">Music</option>
              <option value="Education">Education</option>
            </select>
            <button
              className="bg-green-600 text-white px-4 py-2 rounded w-full"
              onClick={handleCreateGroup}
            >
              Submit
            </button>
          </div>
        )}
        {message && <p className="mt-4 text-green-600">{message}</p>}
      </div>
    </div>
  );
}
