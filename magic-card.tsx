"use client";

import { useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";

export function MagicCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const [pointer, setPointer] = useState({ x: 50, y: 50 });

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    setPointer({
      x: ((event.clientX - rect.left) / rect.width) * 100,
      y: ((event.clientY - rect.top) / rect.height) * 100,
    });
  }

  const style = {
    "--pointer-x": `${pointer.x}%`,
    "--pointer-y": `${pointer.y}%`,
  } as CSSProperties;

  return (
    <div
      className={`magic-card ${className}`}
      style={style}
      onPointerMove={handlePointerMove}
    >
      {children}
    </div>
  );
}
