import { on } from "events";
import React from "react";
import { useState } from "react";
import Link from 'next/link';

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
