"use client";

import { useSession } from "next-auth/react";
import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { UsersIcon } from "@heroicons/react/24/outline";
import { Music, Computer, Dribbble, LibraryBig, MessageCircle } from "lucide-react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";

interface Group {
  id: number;
  title: string;
  description: string;
  category: string;
  is_member: boolean;
  has_pending_request?: boolean;
}

function Header({ title }: { title?: string }) {
  return (
    <div className="text-center py-4 sm:py-8">
      <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">
        {title ? title : "Default title"}
      </h1>
    </div>
  );
}

export default function GroupPage() {
  const { data: session } = useSession();
  const userId = session?.user?.id || "";

  const [groups, setGroups] = useState<Group[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("General Discussion");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");

  const fetchGroups = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:8080/api/groups", {
        headers: {
          "X-User-ID": session?.user?.id || "",
        },
      });
      if (!res.ok) throw new Error("Failed to fetch groups");
      const data = await res.json();
      setGroups(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to fetch groups", err);
      setGroups([]); // Ensure groups is always an array
    } finally {
      setLoading(false);
    }
  }, [session?.user?.id]);

  useEffect(() => {
    if (session) {
      fetchGroups();
    } else {
      setGroups([]); // Clear groups if logged out
      setLoading(false); // Stop loading if no session
    }
  }, [session, fetchGroups]);

  // Debug logging
  useEffect(() => {
    console.log("Session state:", session);
    console.log("Groups state:", groups);
    console.log("Loading state:", loading);
  }, [session, groups, loading]);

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
        creator_id: Number(userId), // Ensure this is a number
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
        return <Computer />;
      case "Sports":
        return <Dribbble />;
      case "Music":
        return <Music />;
      case "Education":
        return <LibraryBig />;
      default:
        return <MessageCircle />;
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

    // Filter by category
    if (selectedCategory === "My Groups") {
      filtered = filtered.filter((group) => group.is_member);
    } else if (selectedCategory !== "All") {
      filtered = filtered.filter(
        (group) => group.category === selectedCategory,
      );
    }

    // Filter by search query
    if (searchQuery.trim()) {
      filtered = filtered.filter(
        (group) =>
          group.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          group.description.toLowerCase().includes(searchQuery.toLowerCase()),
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
        },
      );

      if (!res.ok) {
        throw new Error("Failed to send request");
      }

      // Refresh group data to reflect 'Request Pending'
      fetchGroups();
    } catch (err) {
      console.error("Error requesting to join group:", err);
      alert("Failed to send request.");
    }
  };

  return (
  <div className="flex flex-col h-screen relative">
    {/* Header */}
    <header className="sticky top-0 z-90 flex h-16 shrink-0 items-center gap-2 border-b bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm px-4 rounded-b-xl shadow">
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

    {/* Main Content - Scrollable */}
    <main className="flex-1 overflow-y-auto relative z-10">
      <div className="w-full px-4 sm:px-6 lg:px-8 py-6">
        <Header title="Groups" />
        
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row justify-center items-start sm:items-center mb-8 gap-4">
          <div>
            <p className="text-gray-600 dark:text-gray-400">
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
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-8 border border-gray-200 dark:border-gray-700 transition-all duration-300 animate-in slide-in-from-top max-w-4xl mx-auto">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
              Create New Group
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                className="p-3 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                placeholder="Group Title"
                value={title}
                maxLength={50}
                onChange={(e) => setTitle(e.target.value)}
              />
              <select
                className="p-3 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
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
              className="w-full p-3 border border-gray-300 dark:border-gray-700 rounded-lg mt-4 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
              placeholder="Group Description"
              rows={3}
              value={description}
              maxLength={300}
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
              <div className="mt-4 p-3 bg-green-100 dark:bg-green-900 border border-green-200 dark:border-green-700 text-green-700 dark:text-white rounded-lg">
                {message}
              </div>
            )}
          </div>
        )}

        {/* Search and Filter Section */}
        <div className="mb-8 space-y-6 max-w-4xl mx-auto">
          {/* Search Bar */}
          <div className="relative max-w-md">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg
                className="h-5 w-5 text-gray-400 dark:text-gray-500"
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
              className="block w-full pl-10 pr-3 py-3 border border-gray-300 dark:border-gray-700 rounded-lg leading-5 bg-white dark:bg-gray-800 placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:placeholder-gray-400 dark:focus:placeholder-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
            />
          </div>

          {/* Category Filter Cards */}
          <div className="flex flex-wrap gap-3">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 transform hover:scale-105 flex items-center gap-2 ${selectedCategory === cat
                  ? "bg-blue-600 text-white shadow-lg"
                  : "bg-white dark:bg-gray-800 text-gray-700 dark:text-white border border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-500"
                  }`}
              >
                {cat !== "All" && (
                  <span className="text-lg">{getCategoryIcon(cat)}</span>
                )}
                <span>{cat}</span>
                <span
                  className={`text-xs px-2 py-1 rounded-full ${selectedCategory === cat
                    ? "bg-blue-500 text-white"
                    : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300"
                    }`}
                >
                  {getCategoryCount(cat)}
                </span>
              </button>
            ))}
          </div>

          {/* Active Filters Display */}
          {(selectedCategory !== "All" || searchQuery.trim()) && (
            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
              <span>Active filters:</span>
              {selectedCategory !== "All" && (
                <span className="bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-500 px-2 py-1 rounded-full flex items-center gap-1">
                  {getCategoryIcon(selectedCategory)} {selectedCategory}
                  <button
                    onClick={() => setSelectedCategory("All")}
                    className="ml-1 hover:text-blue-600 dark:hover:text-blue-500"
                  >
                    x
                  </button>
                </span>
              )}
              {searchQuery.trim() && (
                <span className="bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-500 px-2 py-1 rounded-full flex items-center gap-1">
                  &quot;{searchQuery}&quot;
                  <button
                    onClick={() => setSearchQuery("")}
                    className="ml-1 hover:text-green-600 dark:hover:text-green-500"
                  >
                    x
                  </button>
                </span>
              )}
              <button
                onClick={() => {
                  setSelectedCategory("All");
                  setSearchQuery("");
                }}
                className="text-blue-600 dark:text-blue-500 hover:text-blue-800 dark:hover:text-blue-700 underline"
              >
                Clear all
              </button>
            </div>
          )}
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 dark:border-blue-500"></div>
            <span className="ml-3 text-gray-600 dark:text-gray-400">
              Loading groups...
            </span>
          </div>
        )}

        {/* Groups Grid - Full Width with Proper Wrapping */}
        {!loading && (
          <div className="w-full">
            {getFilteredGroups().length === 0 ? (
              <div className="text-center py-12 max-w-2xl mx-auto">
                <UsersIcon className="h-16 w-16 text-gray-400 dark:text-gray-500 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-700 dark:text-white mb-2">
                  {searchQuery.trim() || selectedCategory !== "All"
                    ? "No Groups Found"
                    : "No Groups Yet"}
                </h3>
                <p className="text-gray-500 dark:text-gray-400 mb-4">
                  {searchQuery.trim() || selectedCategory !== "All"
                    ? "Try adjusting your search or filter criteria."
                    : "Be the first to create a group and start building your community!"}
                </p>
                {!searchQuery.trim() && selectedCategory === "All" && (
                  <button
                    onClick={() => setShowForm(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg font-medium transition-all duration-200"
                  >
                    Create First Group
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-4 sm:gap-6 auto-rows-fr">
                {getFilteredGroups().map((group, index) => (
                  <div
                    key={group.id}
                    className="bg-white dark:bg-gray-800 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 border border-gray-200 dark:border-gray-700 overflow-hidden group flex flex-col h-full"
                    style={{
                      animationName: "fadeInUp",
                      animationDuration: "0.6s",
                      animationTimingFunction: "ease-out",
                      animationFillMode: "forwards",
                      animationDelay: `${index * 50}ms`,
                    }}
                  >
                    {/* Card Header */}
                    <div className="p-4 sm:p-6 pb-4 flex-1 flex flex-col">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xl sm:text-2xl">
                          {getCategoryIcon(group.category)}
                        </span>
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium border ${getCategoryColor(group.category)}`}
                        >
                          {group.category}
                        </span>
                      </div>

                      <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white mb-2 group-hover:text-blue-600 dark:group-hover:text-blue-500 transition-colors duration-200 line-clamp-2">
                        {group.title}
                      </h3>

                      <p className="text-gray-600 dark:text-gray-400 text-sm line-clamp-3 leading-relaxed flex-1">
                        {group.description}
                      </p>
                    </div>

                    {/* Card Footer */}
                    <div className="px-4 sm:px-6 pb-4 sm:pb-6 mt-auto">
                      {group.is_member ? (
                        <Link href={`/groups/${group.id}`}>
                          <button className="w-full bg-green-100 hover:bg-green-200 text-green-700 py-2 px-4 rounded-lg font-medium transition-all duration-200 hover:scale-105 text-sm">
                            View Group
                          </button>
                        </Link>
                      ) : group.has_pending_request ? (
                        <button
                          disabled
                          className="w-full bg-orange-100 text-orange-700 py-2 px-4 rounded-lg font-medium cursor-not-allowed text-sm"
                        >
                          Request Pending
                        </button>
                      ) : (
                        <button
                          onClick={() => handleRequestToJoin(group.id)}
                          className="w-full bg-blue-100 hover:bg-blue-200 text-blue-700 py-2 px-4 rounded-lg font-medium transition-all duration-200 hover:scale-105 text-sm"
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
          </div>
        )}

        {/* Bottom padding for scroll space */}
        <div className="h-8"></div>
      </div>
    </main>
  </div>
);
}