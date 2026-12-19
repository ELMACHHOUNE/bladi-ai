import { cn } from "@/lib/utils";

interface LogoProps {
  variant?: "full" | "icon";
  className?: string;
  loading?: "eager" | "lazy";
}

export function Logo({ variant = "full", className, loading = "lazy" }: LogoProps) {
  if (variant === "icon") {
    return (
      <picture className="contents">
        <source
          srcSet="/logo/logo-icon-160.webp 160w, /logo/logo-icon.webp 256w"
          sizes="(min-width: 1024px) 116px, 72px"
          type="image/webp"
        />
        <img
          src="/logo/logo-icon.png"
          alt=""
          aria-hidden="true"
          draggable={false}
          width={256}
          height={256}
          loading={loading}
          decoding="async"
          className={cn("select-none object-contain", className)}
        />
      </picture>
    );
  }

  return (
    <picture className="contents">
      <source
        srcSet="/logo/bladi-logo-480.webp 480w, /logo/bladi-logo-720.webp 720w, /logo/bladi-logo-1280.webp 1280w, /logo/bladi-logo.webp 2172w"
        sizes="(min-width: 1024px) 56rem, (min-width: 640px) 36rem, 92vw"
        type="image/webp"
      />
      <img
        src="/logo/bladi-logo.png"
        alt=""
        aria-hidden="true"
        draggable={false}
        width={2172}
        height={724}
        loading={loading}
        decoding="async"
        className={cn("select-none object-contain", className)}
      />
    </picture>
  );
}
