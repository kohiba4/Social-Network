// import Image from "next/image";
//use client to make this component a client component and add interactivity to the component
import LikeButton from "./like-button";

import { on } from "events";
import React from "react";
import { useState } from "react";

function Header({ title }: { title?: string }) {
  return <h1>{title ? title : 'Default title'}</h1>;
}

//export default is what the next will render as the main component
export default function HomePage() {

  return (
    <div>

    <Header title="Login/reg" />
    
    </div>
  );
}
