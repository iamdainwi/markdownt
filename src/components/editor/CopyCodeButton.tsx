"use client";

import { useState } from "react";

interface CopyCodeButtonProps {
  code: string;
}

export function CopyCodeButton({ code }: CopyCodeButtonProps) {
  const [label, setLabel] = useState("copy");

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setLabel("copied!");
    setTimeout(() => setLabel("copy"), 2000);
  };

  return (
    <button
      onClick={handleCopy}
      className="
        absolute top-2 right-2 z-10
        opacity-0 group-hover:opacity-100
        transition-opacity duration-150
        text-[10px] px-2 py-0.5
        bg-white/10 hover:bg-white/20
        text-white/70 hover:text-white
        rounded font-mono
      "
    >
      {label}
    </button>
  );
}
