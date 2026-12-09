import { useId } from "react";

import { cn } from "@/lib/utils";

export function ZellijStar({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      aria-hidden="true"
      className={cn("size-6", className)}
      fill="currentColor"
    >
      <path d="M24 0l3.64 15.22L40.97 7.03l-8.19 13.33L48 24l-15.22 3.64 8.19 13.33-13.33-8.19L24 48l-3.64-15.22-13.33 8.19 8.19-13.33L0 24l15.22-3.64L7.03 7.03l13.33 8.19L24 0z" />
    </svg>
  );
}

interface ZellijPatternProps {
  className?: string;
  opacity?: number;
  tile?: number;
}

export function ZellijPattern({ className, opacity = 0.05, tile = 64 }: ZellijPatternProps) {
  const rawId = useId();
  const id = `zellij-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;

  return (
    <svg
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0 size-full", className)}
      style={{ opacity }}
    >
      <defs>
        <pattern
          id={id}
          width={tile}
          height={tile}
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(0)"
        >
          <g
            fill="none"
            stroke="currentColor"
            strokeWidth="0.8"
            vectorEffect="non-scaling-stroke"
          >
            <rect x={tile * 0.2} y={tile * 0.2} width={tile * 0.6} height={tile * 0.6} />
            <rect
              x={tile * 0.2}
              y={tile * 0.2}
              width={tile * 0.6}
              height={tile * 0.6}
              transform={`rotate(45 ${tile / 2} ${tile / 2})`}
            />
            <circle cx={tile / 2} cy={tile / 2} r={tile * 0.11} />
            <path
              d={`M${tile / 2} 0V${tile} M0 ${tile / 2}H${tile}`}
              opacity="0.45"
            />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
