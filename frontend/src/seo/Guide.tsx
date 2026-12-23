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
    <nav className="container-page py-10 text-sm" aria-label={t.hero.folder}>
      <h2 className="font-display text-2xl">{t.hero.folder}</h2>
      <div className="my-5 flex flex-wrap gap-x-5 gap-y-3">
        {guides
          .filter((c) => c.slug !== slug)
          .map((c) => (
            <a key={c.id} className="hover:underline" href={href(l, c.slug)}>
              {c.names[l]}
            </a>
          ))}
      </div>
      <div className="flex flex-wrap gap-4 font-semibold">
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
    <article className="container-page grid items-center gap-8 pb-8 pt-28 md:grid-cols-2">
      <div>
        <a className="editorial-kicker" href={href(l)}>
          {site.brand}
        </a>
        <h1 className="my-6 font-display text-4xl font-semibold lg:text-6xl">{h1}</h1>
        <p className="leading-7">{slug ? description : t.hero.description}</p>
        {city && (
          <>
            <p className="my-4 text-sm">{t.hero.disclosure}</p>
            <div className="flex flex-wrap gap-3">
              {chat && (
                <button
                  className="rounded-full bg-foreground px-6 py-3 text-background"
                  onClick={() => chat(city.id)}
                >
                  {t.hero.start}
                </button>
              )}
              <a
                className="rounded-full border border-border px-6 py-3"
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
          </>
        )}
      </div>
      {city && (
        <img
          className="aspect-video w-full rounded-3xl object-cover"
          width="768"
          height="432"
          fetchPriority="high"
          src={`/cities/${slug}-768.webp`}
          srcSet={[320, 480, 768].map((w) => `/cities/${slug}-${w}.webp ${w}w`).join(", ")}
          sizes="(min-width:768px) 46vw, 94vw"
          alt={`${p.name} — ${city.tagline[l]}`}
        />
      )}
    </article>
  );
}
