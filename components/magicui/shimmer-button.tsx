"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";

export function ShimmerButton({
  children,
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { children: ReactNode }) {
  return (
    <button className={`shimmer-button ${className}`} {...props}>
      <span className="shimmer-button-content">{children}</span>
    </button>
  );
}
