// components/UserAvatar.tsx
"use client";

import Image from "next/image";
import { UserCircleIcon } from "@heroicons/react/24/solid";

export default function UserAvatar({
  userImage,
  userName,
  size = 80,
}: {
  userImage?: string;
  userName: string;
  size?: number;
}) {
  const getInitials = (name: string) => {
    const parts = name.trim().split(" ").filter(part => part.length > 0);
    if (parts.length === 0) return "";
    return parts.length === 1
      ? parts[0][0].toUpperCase()
      : (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  const imageSize = `${size}px`;
  // Remove "backend/pkg/db/" from userImage if present
  const sanitizedUserImage = userImage
    ? userImage.replace(/^backend\/pkg\/db\//, "")
    : undefined;
  console.log(
    "UserAvatar rendered with userImage:",
    sanitizedUserImage,
    "and userName:",
    userName,
  );
  return (
    <>
      {userImage ? (
        <Image
          src={`http://localhost:8080/${sanitizedUserImage}`}
          alt={`${userName}'s avatar`}
          width={size}
          height={size}
          className="rounded-full object-cover border-2 border-white shadow bg-white"
          style={{ width: imageSize, height: imageSize }}
          onError={(e) => {
            e.currentTarget.style.display = "none";
            const fallback = e.currentTarget.nextElementSibling as HTMLElement;
            if (fallback) fallback.classList.remove("hidden");
          }}
        />
      ) : null}

      {/* Fallback: Initials or icon */}
      <div
        className={`${
          userImage ? "hidden" : "flex"
        } w-32 h-32 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-4xl border-4 border-white shadow-lg`}
        style={{
          width: imageSize,
          height: imageSize,
          fontSize: `${size * 0.3}px`, // Dynamic font size based on avatar size
        }}
      >
        {getInitials(userName) || (
          <UserCircleIcon
            style={{ width: `${size * 0.6}px`, height: `${size * 0.6}px` }}
          />
        )}
      </div>
    </>
  );
}
