import { strings, languageNames } from "@/i18n/strings";
import { guides, href, languages, site, type Page } from "./pages";

export function PublicShell({ p }: { p: Page }) {
  return (
    <main>
      <Guide p={p} />
      <Directory p={p} />
    </main>
  );
}

export function Directory({ p }: { p: Page }) {
  const { l, slug } = p,
    t = strings[l];
  return (
    <nav
      id={p.city ? "cities" : undefined}
      className="container-page scroll-mt-24 py-10 text-sm"
      aria-label={t.hero.folder}
    >
      <h2
        className={
          p.city
            ? "border-t border-border pt-8 font-display text-3xl font-semibold"
            : "font-display text-2xl"
        }
      >
        {t.hero.folder}
      </h2>
      <div
        className={
          p.city
            ? "mt-5 grid grid-cols-2 gap-x-5 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-10"
            : "my-5 flex flex-wrap gap-x-5 gap-y-3"
        }
      >
        {guides
          .filter((c) => c.slug !== slug)
          .map((c) => (
            <a
              key={c.id}
              className={
                p.city
                  ? "flex items-center justify-between gap-2 border-b border-border/60 py-3.5 font-medium transition-colors hover:text-primary"
                  : "hover:underline"
              }
              href={href(l, c.slug)}
            >
              {c.names[l]}
              {p.city && (
                <span aria-hidden="true" className="text-muted-foreground rtl:-scale-x-100">
                  ↗
                </span>
              )}
            </a>
          ))}
      </div>
      <div className="mt-5 flex flex-wrap gap-4 font-semibold">
        <a href={href(l)}>{site.brand}</a>
        <a href={href(l, "about")}>{t.nav.about}</a>
        {languages
          .filter((lang) => lang !== l)
          .map((lang) => (
            <a key={lang} href={href(lang, slug)}>
              {languageNames[lang]}
            </a>
          ))}
      </div>
    </nav>
  );
}

export function Guide({
  p,
  chat,
  tour,
}: {
  p: Page;
  chat?: (id: string) => void;
  tour?: (id: string) => void;
}) {
  const { l, h1, city, slug, description } = p,
    t = strings[l];
  return (
    <article
      id="top"
      className={city ? "city-cover relative isolate" : "container-page pb-2 pt-28 lg:pt-36"}
    >
      <div className={city ? "container-page" : undefined}>
        <div className={city ? "max-w-xl md:w-1/2" : undefined}>
          <a className="editorial-kicker" href={href(l)}>
            {site.brand}
          </a>
          <h1 className="my-6 font-display text-4xl font-semibold lg:text-6xl">{h1}</h1>
          <p className="max-w-xl leading-7">{slug ? description : t.hero.description}</p>
          {city && (
            <>
              <div className="mt-6 flex flex-wrap gap-3 text-sm font-semibold">
                {chat && (
                  <button
                    className="rounded-full bg-foreground px-5 py-3 text-background transition-colors hover:bg-saffron hover:text-foreground"
                    onClick={() => chat(city.id)}
                  >
                    {t.hero.start}
                  </button>
                )}
                <a
                  className="rounded-full border border-border bg-background/80 px-5 py-3 transition-colors hover:border-foreground/50"
                  href={href(l, "experience/" + city.id)}
                  onClick={(e) => {
                    if (tour && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
                      e.preventDefault();
                      tour(city.id);
                    }
                  }}
                >
                  360° · {p.name}
                </a>
              </div>
              <p className="mt-4 text-xs leading-5 text-muted-foreground">{t.hero.disclosure}</p>
            </>
          )}
        </div>
      </div>
      {city && (
        <img
          className="absolute inset-0 -z-10 size-full object-cover"
          width="768"
          height="432"
          fetchPriority="high"
          src={`/cities/${slug}-768.webp`}
          srcSet={`/cities/${slug}-480.webp 480w, /cities/${slug}-768.webp 768w, /cities/${slug}.webp 1024w`}
          sizes="100vw"
          alt={`${p.name} — ${city.tagline[l]}`}
        />
      )}
    </article>
  );
}
