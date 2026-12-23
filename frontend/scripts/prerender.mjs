import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { JSDOM } from "jsdom";
import sharp from "sharp";
import {
  guides,
  href,
  routes,
  site,
  route,
  page,
  render,
  updateHead,
} from "../node_modules/.cache/bladi-ssg/static.js";

const shell = readFileSync("dist/index.html", "utf8");
const preview = process.env.VERCEL_ENV === "preview";
function save(path, p, hidden = false) {
  const file = `dist${path === "/" ? "/index" : path}.html`;
  mkdirSync(dirname(file), { recursive: true });
  const dom = new JSDOM(shell);
  const doc = dom.window.document;
  updateHead(doc, p, hidden);
  if (preview) doc.querySelector("meta[name=robots]").content = "noindex, follow";
  if (!hidden) doc.getElementById("root").innerHTML = render(p);
  writeFileSync(file, dom.serialize());
  dom.window.close();
}
const seeds = {};
for (const path of routes) {
  const { language: l, slug } = route(path);
  const p = page(l, slug);
  save(path, p);
  if (p.city) save(href(l, "experience/" + p.city.id), p, true);
  const n = p.name;
  if (n || !slug)
    seeds[path] = n
      ? {
          primary: {
            en: `${n} travel guide`,
            fr: `visiter ${n}`,
            ar: `السياحة في ${n}`,
            darija: `chno nzour f ${n}`,
          }[l],
          secondary: [
            p.landmark,
            {
              en: `things to do in ${n}`,
              fr: `que faire à ${n}`,
              ar: `معالم ${n}`,
              darija: `fin nakol f ${n}`,
            }[l],
            `${n} 360°`,
          ],
        }
      : {
          en: ["Morocco travel guide", "Morocco interactive map", "Morocco virtual tour"],
          fr: ["guide touristique Maroc", "carte interactive du Maroc", "visite virtuelle Maroc"],
          ar: ["السياحة في المغرب", "خريطة المغرب التفاعلية", "مرشد سياحي ذكي"],
          darija: ["fin nemchi f lmaghrib", "فين نمشي فالمغرب", "شنو نزور فالمغرب"],
        }[l];
}
save("/404", page("en", "404"), true);
writeFileSync(
  "node_modules/.cache/bladi-ssg/unverified-seeds.json",
  JSON.stringify(seeds, null, 2),
);
const xml = routes
  .map(
    (path) =>
      `  <url><loc>${(site.origin + path).replaceAll("&", "&amp;").replaceAll("<", "&lt;")}</loc></url>`,
  )
  .join("\n");
writeFileSync(
  "dist/sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${preview ? "" : xml}\n</urlset>`,
);
mkdirSync("dist/images/og", { recursive: true });
const logo = await sharp("public/logo/bladi-logo.webp")
  .resize(420, 170, { fit: "inside", withoutEnlargement: true })
  .png()
  .toBuffer();
for (const slug of ["home", ...guides.map((c) => c.slug)]) {
  const id = slug === "home" ? "marrakech" : slug;
  const portrait = await sharp(`public/characters/${id}.webp`)
    .resize(470, 590, { fit: "inside", withoutEnlargement: true })
    .png()
    .toBuffer();
  const scene = await sharp(`public/cities/${id}.webp`)
    .resize(800, 630, { withoutEnlargement: true })
    .png()
    .toBuffer();
  await sharp({ create: { width: 1200, height: 630, channels: 3, background: "#FBF3E4" } })
    .composite([
      { input: scene, gravity: "east" },
      { input: portrait, gravity: "southeast" },
      {
        input: Buffer.from(
          '<svg width="520" height="630"><path fill="#FBF3E4" d="M0 0H400Q630 315 400 630H0Z"/></svg>',
        ),
        left: 0,
        top: 0,
      },
      { input: logo, left: 44, top: 225 },
    ])
    .jpeg({ quality: 85 })
    .toFile(`dist/images/og/${slug}.jpg`);
}
console.log(`Generated ${routes.length} pages, ${guides.length + 1} share cards`);
