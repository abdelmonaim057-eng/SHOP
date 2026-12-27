import type { CSSProperties } from "react";

export function BorderBeam({
  size = 180,
  duration = 12,
}: {
  size?: number;
  duration?: number;
}) {
  return (
    <span
      aria-hidden="true"
      className="border-beam"
      style={{
        "--beam-size": `${size}px`,
        "--beam-duration": `${duration}s`,
      } as CSSProperties}
    />
  );
}
