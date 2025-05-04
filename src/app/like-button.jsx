'use client';
import { useState } from "react";
import React from "react";

export default function LikeButton() {

    const [likes, setLikes] = React.useState(0);

    function handleLike() {
        setLikes(likes + 1);
    }

    return (
        <button onClick={handleLike}>like({likes})</button>
    )
}