import React from "react";

export default function TypingIndicator({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center ${className}`} aria-label="typing">
      <span className="dot bg-gray-400 rounded-full w-1.5 h-1.5 mx-0.5 animate-bounce" style={{ animationDelay: "0ms" }} />
      <span className="dot bg-gray-400 rounded-full w-1.5 h-1.5 mx-0.5 animate-bounce" style={{ animationDelay: "150ms" }} />
      <span className="dot bg-gray-400 rounded-full w-1.5 h-1.5 mx-0.5 animate-bounce" style={{ animationDelay: "300ms" }} />
      <style jsx>{`
        @keyframes bounce {
          0%, 80%, 100% { transform: scale(1); }
          40% { transform: scale(1.5); }
        }
        .animate-bounce {
          animation: bounce 1s infinite;
        }
      `}</style>
    </span>
  );
}
