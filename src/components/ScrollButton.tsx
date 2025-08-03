"use client";

import type React from "react";
import { useState, useEffect } from "react";
import { ArrowUpIcon } from "@heroicons/react/24/outline";
type Props = {
  targetRef?: React.RefObject<HTMLDivElement>;
};

export default function ScrollToTopButton({ targetRef }: Props) {
  const [isVisible, setIsVisible] = useState(false);

  // Show button when page is scrolled down
  useEffect(() => {
    const toggleVisibility = () => {
      if (window.pageYOffset > 300) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    window.addEventListener("scroll", toggleVisibility);
    return () => window.removeEventListener("scroll", toggleVisibility);
  }, []);

  const scrollToTop = () => {
    if (targetRef?.current) {
      // Scroll to the target element smoothly
      targetRef.current.scrollIntoView({
        behavior: "smooth",
        block: "end",
      });
    } else {
      // Fallback: scroll to top of window
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    }
  };

  // if (!isVisible) {
  //   return null
  // }

  return (
    <button
      onClick={scrollToTop}
      className="fixed bottom-10 right-15 z-50 p-3 bg-blue-500 hover:bg-blue-600 text-white rounded-full shadow-lg transition-all duration-300 hover:scale-110 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2"
      aria-label="Scroll to top"
    >
      Post
      {/* <ArrowUpIcon className="w-5 h-5" /> */}
    </button>
  );
}
