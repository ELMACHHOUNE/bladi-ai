# IA BLADI search and sharing

Run from `frontend/` in a full repository checkout. Use npm and the committed lockfile. On Vercel use `frontend` as root, allow build access to files outside that directory (the public catalog is in `../backend/app/data/cities.json`), use `npm run build` and publish `dist`. Check the existing `VITE_API_BASE_URL` for the target environment. Never put private credentials in a frontend variable.

```sh
npm ci
npm run typecheck
npm run lint
npm test
npm run build
npm run seo:check
npm run preview
```

`npm run test:e2e` uses Chromium, a separate Vite instance on 5175 and a mock FastAPI server on 8011. Install the backend virtual environment first. For interactive production preview, allow the exact preview origin (for example `http://127.0.0.1:4173`) in the local backend's `ALLOWED_ORIGINS` before starting it. A blocked catalog request does not mean the HTML failed to build.

## Routes and rendering

- `src/seo/pages.ts` defines production identity, route enumeration, translations and metadata. English uses `/`, French `/fr`, Arabic `/ar`, Latin-script Darija `/ary`. Every locale has home, About and 25 destinations. API IDs are stable: `tanger` stays `tanger`; `el_jadida` becomes `el-jadida` in guide URLs only. The existing `/experience/el_jadida` and localized equivalents are separate noindex launchers pointing to the guide as canonical.
- `vite.config.ts` selects IDs, names and taglines from the canonical catalog at build time. The live map, chat and VR interfaces continue to use API data. Rebuild when catalog copy changes. Existing language preferences may select a localized path on a returning visit to `/`. Explicit destination paths choose their own language.
- `src/seo/head.ts` writes head elements through DOM methods in both jsdom and the browser. The fallback in `index.html` is replaced during generation. Keep the English fallback synchronized with `home.en`. JSON-LD is escaped before serialization. Page IDs reference the website and GoToDev organization; destination graphs include breadcrumbs. No conversation data participates.
- `src/seo/static.tsx` is a separate Vite server build in `node_modules/.cache/bladi-ssg`. `scripts/prerender.mjs` renders `PublicShell` from `Guide.tsx` into the built HTML. `main.tsx` hydrates that tree, then mounts the interactive app. The shell contains visible guide copy, heading, navigation and destination imagery. It never starts WebGL, speech or chat. The app reuses the destination article and directory. Home and About present their localized copy through the original animated sections.
- Vercel clean URLs serve `fr/rabat.html` at `/fr/rabat` without a trailing slash. There is no universal SPA rewrite. Keep `404.html` and check HTTP status after publishing. Only hashed assets receive immutable caching. Development/local preview headers discourage indexing. Vercel builds with `VERCEL_ENV=preview` have noindex metadata and omit public sitemap entries. Run production validation on a production build, not a noindex preview build.
- `public/robots.txt` is copied intact. The production sitemap is generated directly into `dist/sitemap.xml` from the same public routes. No synthetic dates, private sessions, launchers or error pages. Never edit generated HTML or XML manually.

## Editorial maintenance

1. **Destination:** add the canonical catalog entry, translated names/taglines, artwork, responsive derivatives and matching experience entry in `src/data/experiences.ts`. Add the four landmark labels keyed by ID in `pages.ts`, and review geographical accuracy. Update counts in translated copy and tests. Rebuild and check the guide, map and immersive URL. The panorama is a generated demonstration, not documentary imagery.
2. **Language:** update `Language`, provider, language menus, dictionaries, direction, backend translations, `languages`, `code`, localized page builders and landmark tuples in the same order. Update route parsers, social locales, schema and validation. Check [Google's localized versions guidance](https://developers.google.com/search/docs/specialty/international/localized-versions). Google requires ISO 639-1 language codes. English, French and Arabic have reciprocal alternates plus English `x-default`. `ary` is a valid HTML language here but excluded from Google hreflang. Darija remains discoverable via visible links and sitemap. Arabic-script copy would require RTL.
3. **Titles and descriptions:** edit `home`, `guide`, `intro` and landmark labels in `pages.ts`, or About and hero strings in `src/i18n/strings.ts`. Review the generated page alongside the card. Avoid unverifiable claims or ratings.
4. **Keyword planning:** `scripts/prerender.mjs` generates `node_modules/.cache/bladi-ssg/unverified-seeds.json` outside `dist`. Home arrays list the primary seed first. Destination records include primary and secondary terms. Treat them as suggestions only. Compare real queries by page and country in Search Console before revising content. No keyword tags or traffic estimates.
5. **Share images:** `npm run build` uses Sharp to composite existing city WebP, character and original logo into 1200 × 630 JPEG cards in `dist/images/og`. About uses the home card. Inspect images after artwork changes. No conversion of the original VR textures is required.

## QA and post-deployment checks

`npm run seo:check` parses generated HTML and XML, checks metadata uniqueness, locale, links, schema graph shape, headings, responsive images and card dimensions. Errors fail the command; editorial length warnings are advisory. It requires the matching server build cache. Also inspect page source with JavaScript disabled and check language switching, refresh, browser history and network requests with JavaScript enabled.

1. Check [robots.txt](https://iabladi.ma/robots.txt) and [sitemap.xml](https://iabladi.ma/sitemap.xml) for HTTP 200, production URLs and no preview directives. Test `/`, `/fr/rabat`, `/ar/el-jadida`, `/ary/tanger`, `/about`, `/experience/rabat` and a nonexistent destination (404). Confirm the API allows the production origin.
2. In [Google Search Console](https://search.google.com/search-console), add the `iabladi.ma` domain property, publish the provided DNS TXT record and verify. Submit `https://iabladi.ma/sitemap.xml` under Sitemaps. Use URL Inspection and Test Live URL for representative pages; compare declared and selected canonicals, rendered HTML and indexing status. Review Pages and Performance after recrawling.
3. Check both home and destination URLs in [Schema.org Validator](https://validator.schema.org/) and [Rich Results Test](https://search.google.com/test/rich-results). Local graph checks do not establish Google eligibility. Inspect social previews and image responses separately.
4. Use [PageSpeed Insights](https://pagespeed.web.dev/) on mobile and desktop and Search Console's Core Web Vitals report. Track field p75 LCP ≤2.5 s, INP ≤200 ms and CLS ≤0.1. Local timings cannot establish field performance. Verify no 8K downloads before entering VR, and test microphone permissions, live providers and physical WebXR hardware separately.
