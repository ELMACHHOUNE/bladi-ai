import { cn } from "@/lib/utils";

interface LogoProps {
  variant?: "full" | "icon";
  className?: string;
}

export function Logo({ variant = "full", className }: LogoProps) {
  if (variant === "icon") {
    return (
      <picture className="contents">
        <source srcSet="/logo/logo-icon.webp" type="image/webp" />
        <img
          src="/logo/logo-icon.png"
          alt=""
          aria-hidden="true"
          draggable={false}
          width={256}
          height={256}
          decoding="async"
          className={cn("select-none object-contain", className)}
        />
      </picture>
    );
  }

  return (
    <picture className="contents">
      <source srcSet="/logo/halqa-logo.webp" type="image/webp" />
      <img
        src="/logo/halqa-logo.png"
        alt=""
        aria-hidden="true"
        draggable={false}
        decoding="async"
        className={cn("select-none object-contain", className)}
      />
    </picture>
  );
}
