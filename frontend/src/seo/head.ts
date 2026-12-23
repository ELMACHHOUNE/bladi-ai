import { code, href, site, type Page } from "./pages";
declare const __PREVIEW__: boolean;

function schema({ url, l, title, description, city, name, image, slug }: Page) {
  const publisher = { "@id": site.company + "#organization" };
  const website = { "@id": site.origin + "/#website" };
  const destination = { "@id": url + "#destination" };
  const breadcrumb = { "@id": url + "#breadcrumb" };
  const brand = { name: site.brand, url: site.origin + "/", publisher, alternateName: "بلادي" };
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Organization", ...publisher, name: site.publisher, url: site.company },
      { "@type": "WebSite", ...website, ...brand },
      {
        "@type": slug === "about" ? "AboutPage" : "WebPage",
        "@id": url + "#page",
        url,
        name: title,
        description,
        inLanguage: code(l),
        image,
        isPartOf: website,
        publisher,
        ...(city ? { mainEntity: destination, breadcrumb } : {}),
      },
      ...(!slug
        ? [
            {
              "@type": "WebApplication",
              "@id": site.origin + "/#webapp",
              ...brand,
              applicationCategory: "TravelApplication",
              operatingSystem: "Web",
              description,
              image,
              inLanguage: ["en", "fr", "ar", "ary"],
            },
          ]
        : []),
      ...(city
        ? [
            { "@type": "TouristDestination", ...destination, name, url, image, description },
            {
              "@type": "BreadcrumbList",
              ...breadcrumb,
              itemListElement: [
                { "@type": "ListItem", position: 1, name: site.brand, item: site.origin + href(l) },
                { "@type": "ListItem", position: 2, name, item: url },
              ],
            },
          ]
        : []),
    ],
  };
}

export function updateHead(doc: Document, p: Page, privateView = false) {
  const { title, description, url, image, alt, l, slug } = p;
  const head = doc.head;
  doc.documentElement.lang = code(l);
  doc.documentElement.dir = p.dir;
  head
    .querySelectorAll(
      'title,meta[name="description"],meta[name="robots"],meta[property^="og:"],meta[name^="twitter:"],link[rel="canonical"],link[hreflang],script[type="application/ld+json"]',
    )
    .forEach((el) => el.remove());
  doc.title = title;
  function add(tag: string, attrs: Record<string, string>) {
    const el = doc.createElement(tag);
    for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
    head.append(el);
    return el;
  }
  const shared = { title, description, image, "image:alt": alt };
  const og = {
    ...shared,
    type: "website",
    site_name: site.brand,
    url,
    locale: { en: "en_GB", fr: "fr_MA", ar: "ar_MA", darija: "ar_MA" }[l],
    "image:width": "1200",
    "image:height": "630",
    "image:type": "image/jpeg",
    "image:secure_url": image,
  };
  for (const [key, content] of Object.entries(og)) add("meta", { property: "og:" + key, content });
  for (const [key, content] of Object.entries({ ...shared, card: "summary_large_image" }))
    add("meta", { name: "twitter:" + key, content });
  add("meta", { name: "description", content: description });
  add("meta", {
    name: "robots",
    content: __PREVIEW__ || p.missing || privateView ? "noindex, follow" : site.robots,
  });
  if (p.missing) return;
  add("link", { rel: "canonical", href: url });
  if (privateView) return;
  if (l !== "darija")
    for (const lang of ["en", "fr", "ar", "x-default"] as const) {
      add("link", {
        rel: "alternate",
        hreflang: lang,
        href: site.origin + href(lang === "x-default" ? "en" : lang, slug),
      });
    }
  add("script", { type: "application/ld+json" }).textContent = JSON.stringify(schema(p)).replaceAll(
    "<",
    "\\u003c",
  );
}
