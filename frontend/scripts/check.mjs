import { readFileSync, existsSync } from "node:fs";
import { JSDOM } from "jsdom";
import sharp from "sharp";
import { routes, route, page, code, href, site } from "../node_modules/.cache/bladi-ssg/static.js";

const errors = [],
  warnings = [],
  titles = new Set(),
  descriptions = new Set();
const read = (file) => readFileSync("dist/" + file, "utf8");
const file = (path) => `dist${path === "/" ? "/index" : path}.html`;
const xml = new JSDOM(read("sitemap.xml"), { contentType: "application/xml" }).window.document;
const urls = Array.from(xml.querySelectorAll("urlset > url > loc"), (el) => el.textContent);
if (
  xml.documentElement.namespaceURI !== "http://www.sitemaps.org/schemas/sitemap/0.9" ||
  urls.length !== routes.length ||
  new Set(urls).size !== routes.length
)
  errors.push("Invalid sitemap or duplicate URLs");
if (!read("robots.txt").includes(`Sitemap: ${site.origin}/sitemap.xml`))
  errors.push("robots sitemap");
for (const path of routes) {
  const check = (ok, label) => {
    if (!ok) errors.push(`${path}: ${label}`);
  };
  const { language: l, slug } = route(path),
    p = page(l, slug);
  const dom = new JSDOM(readFileSync(file(path), "utf8"), { url: p.url });
  const doc = dom.window.document,
    all = (s) => [...doc.querySelectorAll(s)];
  function one(s) {
    const nodes = all(s);
    check(nodes.length === 1, `expected one ${s}`);
    return nodes[0];
  }
  check(urls.includes(p.url), "not in sitemap");
  check(doc.documentElement.lang === code(l) && doc.dir === p.dir, "language/direction");
  check(one("title")?.textContent === p.title && !titles.has(doc.title) && doc.title, "title");
  titles.add(doc.title);
  const desc = one("meta[name=description]")?.content;
  check(desc && desc === p.description && !descriptions.has(desc), "description");
  descriptions.add(desc);
  if (doc.title.length > 65) warnings.push(`${path}: review title length`);
  check(one("link[rel=canonical]")?.getAttribute("href") === p.url, "canonical");
  check(
    one("meta[name=robots]")?.content === site.robots &&
      !all("meta[name=keywords i],meta[name=googlebot i]").length,
    "indexing directives",
  );
  const tags = all("meta[name],meta[property]").map(
    (m) => (m.name || m.getAttribute("property")) + m.getAttribute("media"),
  );
  check(new Set(tags).size === tags.length, "duplicate metadata");
  for (const key of [
    "og:title",
    "og:description",
    "og:url",
    "og:image",
    "og:image:alt",
    "twitter:title",
    "twitter:description",
    "twitter:card",
    "twitter:image",
    "twitter:image:alt",
  ]) {
    const value = one(`meta[name="${key}"],meta[property="${key}"]`)?.content;
    check(value && (!key.endsWith(":image") || value === p.image), key);
  }
  const langs = l === "darija" ? [] : ["en", "fr", "ar", "x-default"];
  check(all("link[hreflang]").length === langs.length, "alternate count");
  for (const lang of langs) {
    const target = href(lang === "x-default" ? "en" : lang, slug);
    check(
      routes.includes(target) &&
        one(`link[rel=alternate][hreflang="${lang}"]`)?.getAttribute("href") ===
          site.origin + target,
      lang,
    );
  }
  check(
    one("h1")?.textContent.trim() === p.h1 &&
      doc.querySelector("main p")?.textContent.trim() &&
      all("nav a").length >= 25,
    "visible content",
  );
  for (const a of all("a"))
    check(
      a.origin === site.origin && existsSync(file(a.pathname)) && a.textContent.trim(),
      `link ${a.href}`,
    );
  for (const img of all("img")) {
    check(img.alt && existsSync("dist" + new URL(img.src).pathname), "image");
    for (const src of img.srcset.split(","))
      check(existsSync("dist" + src.trim().split(" ")[0]), src);
  }
  try {
    const image = await sharp("dist" + new URL(p.image).pathname).metadata();
    check(image.format === "jpeg" && image.width === 1200 && image.height === 630, "share image");
    const graph = JSON.parse(one('script[type="application/ld+json"]').textContent);
    const types = p.city
      ? ["WebPage", "BreadcrumbList", "TouristDestination"]
      : slug
        ? ["AboutPage"]
        : ["WebSite", "WebPage", "WebApplication", "Organization"];
    const nodes = graph["@graph"];
    check(
      graph["@context"] === "https://schema.org" &&
        types.every((type) => nodes.some((n) => n["@type"] === type)) &&
        new Set(nodes.map((n) => n["@id"])).size === nodes.length &&
        nodes.some((n) => n.url === p.url && n.inLanguage === code(l)),
      "JSON-LD graph",
    );
  } catch (e) {
    check(false, e.message);
  }
  dom.window.close();
}
console.warn("Warnings:", warnings);
console.log(`${routes.length} pages, ${urls.length} sitemap URLs, ${errors.length} errors`);
if (errors.length) {
  console.error(errors);
  process.exitCode = 1;
}
