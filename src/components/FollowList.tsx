import { FollowUser } from "@/lib/api";
import { useSession } from "next-auth/react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import UserAvatar from "./UserAvatar";

interface FollowListProps {
  id: number;
  type: "followers" | "following";
  onClose: () => void;
}

interface BackendFollowItem {
  id?: number;
  username?: string;
  firstName?: string;
  lastName?: string;
  avatar?: string;
  user?: {
    id: number;
    username: string;
    firstName: string;
    lastName: string;
    avatar: string;
  };
}

export default function FollowList({ id, type, onClose }: FollowListProps) {
  const { data: session } = useSession();
  const router = useRouter();
  const [followerData, setFollowerData] = useState<FollowUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchFollowList = async () => {
    if (!session?.user?.id) return;

    try {
      setLoading(true);
      setError(null);

      const url = `http://localhost:8080/api/profile/${id}/${type}`;

      const response = await fetch(url, {
        credentials: "include",
        headers: {
          "X-User-ID": session.user.id,
        },
      });

      if (response.ok) {
        const data = await response.json();
        console.log(`${type} data received:`, data);

        if (!data || data.length === 0) {
          setFollowerData([]); // set as empty array
          return;
        }

        // Transform the backend response to match FollowUser interface
        const transformedData = data.map((item: BackendFollowItem) => ({
          id: item.user?.id || item.id,
          username: item.user?.username || item.username,
          firstName: item.user?.firstName || item.firstName,
          lastName: item.user?.lastName || item.lastName,
          pfp: item.user?.avatar || item.avatar,
        }));

        setFollowerData(transformedData);
      } else {
        const errorText = await response.text();
        console.error("Failed to fetch follow data:", errorText);
        setError(`Failed to load ${type}`);
      }
    } catch (error) {
      console.error("Error fetching follow list:", error);
      setError(`Error loading ${type}`);
    } finally {
      setLoading(false);
    }
  };

  const handleUserClick = (userId: number) => {
    console.log("Navigating to user profile:", userId);
    onClose(); // Close the popup first

        // Check if it's the current user's own profile
    if (session?.user?.id === String(userId)) {
      router.push('/profile');
    } else {
      router.push(`/users/${userId}`);
    }
  };

  useEffect(() => {
    fetchFollowList();
  }, [id, type, session?.user?.id]);

  if (!session) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 flex items-center justify-center z-50"
      style={{ backgroundColor: "rgba(0, 0, 0, 0.5)" }}
      onClick={onClose} // Close when clicking on backdrop
    >
      <div
        className="bg-white rounded-lg p-6 w-full max-w-md max-h-96 overflow-hidden shadow-xl"
        onClick={(e) => e.stopPropagation()} // Prevent closing when clicking on modal content
      >
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">
            {type === "followers" ? "Followers" : "Following"}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-xl"
            aria-label="Close"
          >
            x
          </button>
        </div>

        <div className="overflow-y-auto max-h-80">
          {loading ? (
            <div className="flex justify-center py-4">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
            </div>
          ) : error ? (
            <div className="text-center py-4 text-red-500">{error}</div>
          ) : followerData.length === 0 ? (
            <div className="text-center py-4 text-gray-500">
              No {type} found
            </div>
          ) : (
            <ul className="space-y-3">
              {followerData.map((user) => (
                <li
                  key={user.id}
                  className="flex items-center space-x-3 p-2 hover:bg-gray-50 rounded-lg cursor-pointer transition-colors"
                  onClick={() => handleUserClick(user.id)}
                >
                  <UserAvatar
                    userImage={user.pfp}
                    userName={`${user.firstName} ${user.lastName}`}
                    size={40}
                  />
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">
                      {user.firstName} {user.lastName}
                    </p>
                    <p className="text-sm text-gray-500">@{user.username}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
