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

export function MoroccanStar({
  className,
  strokeWidth = 1.6,
}: {
  className?: string;
  strokeWidth?: number;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={cn("size-6", className)}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinejoin="round"
    >
      <path d="M12 2 17.88 20.09 2.49 8.91H21.51L6.12 20.09Z" />
    </svg>
  );
}

export function ZellijMedallion() {
  return (
    <svg
      aria-hidden="true"
      viewBox="-101 -101 202 202"
      className="pointer-events-none absolute left-1/2 top-1/2 w-[108%] -translate-x-1/2 -translate-y-1/2 text-zellij opacity-30 dark:opacity-25"
      fill="none"
      stroke="currentColor"
      strokeWidth="0.42"
      strokeLinejoin="round"
    >
      {/* Each sector meets its neighbors along rays at ±11.25 degrees. */}
      {Array.from({ length: 16 }, (_, i) => (
        <g key={i} transform={`rotate(${i * 22.5})`}>
          <path
            d="M0 -100 16 -80.44 10 -50.27 0 -60 -10 -50.27 -16 -80.44Z"
            fill={i % 2 ? "var(--saffron)" : "currentColor"}
            fillOpacity="0.18"
          />
          <path d="M0 -95 12.6 -79.6 7.9 -56.5 0 -64 -7.9 -56.5 -12.6 -79.6Z" />
          <path d="M0 -89 8 -79 0 -69 -8 -79Z" fill="var(--saffron)" fillOpacity="0.45" />
          <path d="M0 -60 10 -50.27 6 -30.16 0 -24 -6 -30.16 -10 -50.27Z" />
          <path d="M0 -52 5.8 -46 0 -31 -5.8 -46Z" fill="currentColor" fillOpacity="0.25" />
        </g>
      ))}
    </svg>
  );
}

interface ZellijPatternProps {
  className?: string;
  opacity?: number;
  tile?: number;
}

// Eightfold zellige: the diagonal tips meet the smaller stars at the tile corners.
export function ZellijRosette({ className, tile = 128, opacity = 0.16 }: ZellijPatternProps) {
  const id = `rosette-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <svg
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0 size-full", className)}
      style={{ opacity }}
    >
      <defs>
        <RosetteTile id={id} tile={tile} />
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

export function RosetteTile({ id, tile, ink = "currentColor" }: { id: string; tile: number; ink?: string }) {
  return (
    <pattern id={id} patternUnits="userSpaceOnUse" width={tile} height={tile} viewBox="-50 -50 100 100">
          <g color={ink} stroke="currentColor" strokeWidth="0.85" fill="none" strokeLinejoin="round">
            {Array.from({ length: 8 }, (_, i) => (
              <g key={i} transform={`rotate(${45 * i})`}>
                <path
                  d="M0 -20.71 6.07 -14.64 14.64 -35.36 0 -50 -14.64 -35.36 -6.07 -14.64Z"
                  fill={i % 2 ? "var(--saffron)" : "currentColor"}
                  fillOpacity="0.15"
                />
                <path d="M0 -44 9.76 -34.24 4.5 -21.5 0 -26 -4.5 -21.5 -9.76 -34.24Z" opacity="0.65" />
              </g>
            ))}
            {[0, 90, 180, 270].map((angle) => (
              <path key={angle} transform={`rotate(${angle})`}
                d="M50 29.29 43.93 35.36H35.36V43.93L29.29 50H50Z"
                fill="var(--saffron)" fillOpacity="0.36" stroke="none" />
            ))}
            {[0, 90, 180, 270].map((angle) => (
              <path key={angle} transform={`rotate(${angle})`} d="M50 29.29 43.93 35.36H35.36V43.93L29.29 50M50 0 35.36 35.36 0 50" />
            ))}
          </g>
    </pattern>
  );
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
