"use client";

import { useSession } from "next-auth/react";
import { useState, useEffect } from "react";
import Link from "next/link";
import { UsersIcon, EyeIcon } from "@heroicons/react/24/outline";

interface Group {
  id: number;
  title: string;
  description: string;
  category: string;
  is_member: boolean;
  has_pending_request?: boolean;
}

export default function Page() {
  const { data: session } = useSession();
  const userId = parseInt(session?.user?.id || "0", 10);
  console.log("user id groups page:", userId);

  const [groups, setGroups] = useState<Group[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("General Discussion");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [pendingRequests, setPendingRequests] = useState<number[]>([]);

  useEffect(() => {
    if (session) {
      fetchGroups();
    } else {
      setGroups([]); // Clear groups if logged out
    }
  }, [session]);

  const fetchGroups = async () => {
    if (!userId) {
      console.warn("User ID missing — not fetching groups");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("http://localhost:8080/api/groups", {
        headers: {
          "Content-Type": "application/json",
          "X-User-ID": String(userId),
        },
      });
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

    console.log("create group response status:", res.status);
    console.log("create group response ok:", res.ok);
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

  const getCategoryColor = (category: string) => {
    const colors = {
      Technology: "bg-blue-100 text-blue-800 border-blue-200",
      Sports: "bg-green-100 text-green-800 border-green-200",
      "General Discussion": "bg-gray-100 text-gray-800 border-gray-200",
      Music: "bg-purple-100 text-purple-800 border-purple-200",
      Education: "bg-orange-100 text-orange-800 border-orange-200",
    };
    return (
      colors[category as keyof typeof colors] ||
      "bg-gray-100 text-gray-800 border-gray-200"
    );
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "Technology":
        return "💻";
      case "Sports":
        return "⚽";
      case "Music":
        return "🎵";
      case "Education":
        return "📚";
      default:
        return "💬";
    }
  };

  const categories = [
    "All",
    "My Groups",
    "Technology",
    "Sports",
    "General Discussion",
    "Music",
    "Education",
  ];

  const getFilteredGroups = () => {
    let filtered = groups;

    if (selectedCategory === "My Groups") {
      filtered = filtered.filter((group) => group.is_member);
    } else if (selectedCategory !== "All") {
      filtered = filtered.filter(
        (group) => group.category === selectedCategory
      );
    }

    if (searchQuery.trim()) {
      filtered = filtered.filter(
        (group) =>
          group.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          group.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    return filtered;
  };

  const getCategoryCount = (category: string) => {
    if (!groups) return 0;

    if (category === "All") return groups.length;

    if (category === "My Groups") {
      return groups.filter((group) => group.is_member).length;
    }

    return groups.filter((group) => group.category === category).length;
  };

  const handleRequestToJoin = async (groupId: number) => {
    try {
      const res = await fetch(
        `http://localhost:8080/api/groups/${groupId}/request`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-User-ID": userId,
          },
        }
      );

      if (!res.ok) {
        throw new Error("Failed to send request");
      }

      // ✅ Refresh group data to reflect 'Request Pending'
      fetchGroups();
    } catch (err) {
      console.error("Error requesting to join group:", err);
      alert("Failed to send request.");
    }
  };

  if (!session) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center p-8 bg-white rounded-xl shadow-lg">
          <UsersIcon className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-700 mb-2">
            Sign In Required
          </h2>
          <p className="text-gray-500">
            Please sign in to view and join groups.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen ">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-400 mb-2">Groups</h1>
            <p className="text-gray-500">
              Discover and join communities that match your interests
            </p>
          </div>

          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl"
          >
            {showForm ? "Cancel" : "Create Group"}
          </button>
        </div>

        {/* Create Group Form */}
        {showForm && (
          <div className="bg-white rounded-xl shadow-lg p-6 mb-8 border border-gray-200 transition-all duration-300 animate-in slide-in-from-top">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Create New Group
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                className="p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                placeholder="Group Title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              <select
                className="p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="General Discussion">General Discussion</option>
                <option value="Technology">Technology</option>
                <option value="Sports">Sports</option>
                <option value="Music">Music</option>
                <option value="Education">Education</option>
              </select>
            </div>
            <textarea
              className="w-full p-3 border border-gray-300 rounded-lg mt-4 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
              placeholder="Group Description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <div className="flex gap-3 mt-4">
              <button
                className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg font-medium transition-all duration-200 transform hover:scale-105"
                onClick={handleCreateGroup}
              >
                Create Group
              </button>
              <button
                className="bg-gray-500 hover:bg-gray-600 text-white px-6 py-2 rounded-lg font-medium transition-all duration-200"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>
            </div>
            {message && (
              <div className="mt-4 p-3 bg-green-100 border border-green-200 text-green-700 rounded-lg">
                {message}
              </div>
            )}
          </div>
        )}

        {/* Search and Filter Section */}
        <div className="mb-8 space-y-6">
          {/* Search Bar */}
          <div className="relative max-w-md">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg
                className="h-5 w-5 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
            <input
              type="text"
              placeholder="Search groups..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
            />
          </div>

          {/* Category Filter Cards */}
          <div className="flex flex-wrap gap-3">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 transform hover:scale-105 flex items-center gap-2 ${
                  selectedCategory === cat
                    ? "bg-blue-600 text-white shadow-lg"
                    : "bg-white text-gray-700 border border-gray-200 hover:border-blue-300 hover:text-blue-600"
                }`}
              >
                {cat !== "All" && (
                  <span className="text-lg">{getCategoryIcon(cat)}</span>
                )}
                <span>{cat}</span>
                <span
                  className={`text-xs px-2 py-1 rounded-full ${
                    selectedCategory === cat
                      ? "bg-blue-500 text-white"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {getCategoryCount(cat)}
                </span>
              </button>
            ))}
          </div>

          {/* Active Filters Display */}
          {(selectedCategory !== "All" || searchQuery.trim()) && (
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <span>Active filters:</span>
              {selectedCategory !== "All" && (
                <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full flex items-center gap-1">
                  {getCategoryIcon(selectedCategory)} {selectedCategory}
                  <button
                    onClick={() => setSelectedCategory("All")}
                    className="ml-1 hover:text-blue-600"
                  >
                    ×
                  </button>
                </span>
              )}
              {searchQuery.trim() && (
                <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full flex items-center gap-1">
                  {searchQuery}
                  <button
                    onClick={() => setSearchQuery("")}
                    className="ml-1 hover:text-green-600"
                  >
                    ×
                  </button>
                </span>
              )}
              <button
                onClick={() => {
                  setSelectedCategory("All");
                  setSearchQuery("");
                }}
                className="text-blue-600 hover:text-blue-800 underline"
              >
                Clear all
              </button>
            </div>
          )}
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <span className="ml-3 text-gray-600">Loading groups...</span>
          </div>
        )}

        {/* Groups Grid */}
        {!loading && (
          <>
            {getFilteredGroups()?.length === 0 ? (
              <div className="text-center py-12">
                <UsersIcon className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-700 mb-2">
                  {searchQuery.trim() || selectedCategory !== "All"
                    ? "No Groups Found"
                    : "No Groups Yet"}
                </h3>
                <p className="text-gray-500 mb-4">
                  {searchQuery.trim() || selectedCategory !== "All"
                    ? "Try adjusting your search or filter criteria."
                    : "Be the first to create a group and start building your community!"}
                </p>
                {!searchQuery.trim() && selectedCategory === "All" && (
                  <button
                    onClick={() => setShowForm(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-all duration-200"
                  >
                    Create First Group
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {getFilteredGroups()?.map((group, index) => (
                  <div
                    key={group.id}
                    className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 border border-gray-200 overflow-hidden group"
                    style={{
                      animationName: "fadeInUp",
                      animationDuration: "0.6s",
                      animationTimingFunction: "ease-out",
                      animationFillMode: "forwards",
                      animationDelay: `${index * 100}ms`,
                    }}
                  >
                    {/* Card Header */}
                    <div className="p-6 pb-4">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-2xl">
                          {getCategoryIcon(group.category)}
                        </span>
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium border ${getCategoryColor(
                            group.category
                          )}`}
                        >
                          {group.category}
                        </span>
                      </div>

                      <h3 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors duration-200">
                        {group.title}
                      </h3>

                      <p className="text-gray-600 text-sm line-clamp-3 leading-relaxed">
                        {group.description}
                      </p>
                    </div>
                    {/* Card Footer */}
                    <div className="px-6 pb-6">
                      {group.is_member ? (
                        <Link href={`/groups/${group.id}`}>
                          <button className="w-full bg-green-100 hover:bg-green-200 text-green-700 py-2 px-4 rounded-lg font-medium transition-all duration-200 hover:scale-105">
                            View Group
                          </button>
                        </Link>
                      ) : group.has_pending_request ? (
                        <button
                          disabled
                          className="w-full bg-orange-100 text-orange-700 py-2 px-4 rounded-lg font-medium cursor-not-allowed"
                        >
                          Request Pending
                        </button>
                      ) : (
                        <button
                          onClick={() => handleRequestToJoin(group.id)}
                          className="w-full bg-blue-100 hover:bg-blue-200 text-blue-700 py-2 px-4 rounded-lg font-medium transition-all duration-200 hover:scale-105"
                        >
                          Request to Join
                        </button>
                      )}
                    </div>

                    {/* Hover Effect Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-blue-600/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      <style jsx>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .line-clamp-3 {
          display: -webkit-box;
          -webkit-line-clamp: 3;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>
    </div>
  );
}
