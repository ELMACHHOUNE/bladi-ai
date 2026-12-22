import { useLanguage } from "@/i18n/LanguageProvider";
import { cn } from "@/lib/utils";

interface LogoProps {
  variant?: "full" | "icon";
  className?: string;
  loading?: "eager" | "lazy";
}

export function Logo({ variant = "full", className, loading = "lazy" }: LogoProps) {
  const { t, rtl } = useLanguage();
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
    <span className={cn("flex items-center justify-center gap-[4%] @container", className)}>
      <Logo variant="icon" className="w-1/4" loading={loading} />
      <span className={cn("whitespace-nowrap font-semibold leading-tight", rtl
        ? "font-wordmark-arabic text-[20cqw]"
        : "font-display text-[13cqw]")}>
        {t.about.brand}
      </span>
    </span>
  );
}
