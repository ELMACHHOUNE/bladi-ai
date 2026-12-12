import { cn } from "@/lib/utils";

interface LogoProps {
  variant?: "full" | "icon";
  className?: string;
}

export function Logo({ variant = "full", className }: LogoProps) {
  if (variant === "icon") {
    return (
      <img
        src="/logo/logo-icon.png"
        alt=""
        aria-hidden="true"
        draggable={false}
        className={cn("select-none object-contain", className)}
      />
    );
  }

  return (
    <picture>
      <source srcSet="/logo/halqa-logo.svg" type="image/svg+xml" />
      <img
        src="/logo/halqa-logo.png"
        alt=""
        aria-hidden="true"
        draggable={false}
        className={cn("select-none object-contain", className)}
      />
    </picture>
  );
}
