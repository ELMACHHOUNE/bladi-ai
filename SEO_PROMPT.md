Act as a senior SEO engineer, React TypeScript architect,
technical SEO specialist and web performance expert.

Your mission is to audit, implement, optimize and verify the
complete SEO infrastructure of my existing project, IA BLADI.

You must modify the actual project files and implement the
solution. Do not only provide recommendations or example code.

============================================================

1. # PROJECT CONTEXT

Project name: IA BLADI
Arabic name: بلادي
Production domain: https://iabladi.ma
Publisher: GoToDev
Publisher website: https://gotodev.ma

IA BLADI is an AI-powered Moroccan tourism platform featuring:

- 25 Moroccan destinations
- Interactive map of Morocco
- AI-powered Moroccan city guides
- Illustrated Moroccan characters
- AI chatbot
- Voice conversations
- Moroccan culture and history
- Tourist attractions and monuments
- Restaurants and gastronomy
- Beaches and natural destinations
- Traditional Moroccan crafts
- 360-degree panoramic images
- Virtual reality experiences using Three.js and WebXR

Supported languages:

- English (en)
- French (fr)
- Arabic (ar)
- Moroccan Darija (ary)

The frontend currently uses React, TypeScript and Vite.

Inspect the actual repository to confirm the architecture,
dependencies, routing system, internationalization system,
deployment configuration and existing data structure.

============================================================ 2. IMPORTANT DEVELOPMENT RULES
============================================================

Before modifying anything:

1. Read the existing project structure.
2. Read package.json and identify the package manager.
3. Read index.html.
4. Read src/main.tsx and App.tsx.
5. Inspect all existing routes.
6. Inspect existing translation files.
7. Inspect destination data and assets.
8. Inspect the existing SEO implementation.
9. Inspect deployment configuration.
10. Check git status and preserve existing user changes.

Use available documentation tools and Context7 MCP if available
to verify current recommendations and compatible dependencies.

IMPORTANT CONSTRAINTS:

- Preserve the existing UI and UX.
- Preserve the existing design system.
- Preserve existing animations.
- Preserve the existing interactive map.
- Preserve the AI chatbot.
- Preserve voice conversations.
- Preserve all Three.js and WebXR functionality.
- Preserve existing API integrations.
- Preserve authentication and application state.
- Preserve dark mode and light mode.
- Preserve existing responsive behavior.
- Preserve the backend architecture.
- Preserve existing environment variables.
- Never expose private API keys.
- Do not migrate the project to Next.js.
- Do not rewrite the entire application.
- Do not install unnecessary dependencies.
- Do not delete unrelated files.
- Do not overwrite unrelated user changes.
- Do not commit, push or deploy automatically.

Follow the existing project conventions wherever possible.

============================================================ 3. FIX INDEX.HTML
============================================================

Audit and optimize the current index.html.

Remove the following obsolete metadata:

<meta name="keywords" content="..." />

Google Search does not use meta keywords as a ranking signal.

Do not move the same keyword list into another invisible HTML
element or dynamically regenerate the meta keywords tag.

Remove redundant Googlebot directives when they simply repeat
the general robots directives.

Keep appropriate existing metadata, including:

- UTF-8
- Responsive viewport
- Referrer policy
- Canonical URL
- Author
- Application name
- Theme colors
- Favicons
- Apple touch icon
- Open Graph
- Twitter cards
- JSON-LD
- Existing backend preconnect
- Existing theme initialization script
- React root element
- Existing application entry point

Use this as the default English homepage metadata:

Title:
Morocco Travel Guide & 360° Virtual Tours | IA BLADI

Description:
Discover 25 Moroccan destinations with IA BLADI. Explore historic
medinas, local food and 360° virtual tours with multilingual AI
travel guides.

Production domain:
https://iabladi.ma/

Brand:
IA BLADI

Publisher:
GoToDev

Make sure homepage metadata is not incorrectly reused as the
canonical metadata of every destination page.

Keep the static fallback metadata compatible with the dynamic
SEO implementation.

Prevent duplicate title, canonical, description and social tags.

============================================================ 4. CREATE A CENTRALIZED SEO DATA SYSTEM
============================================================

Create a scalable, maintainable and strongly typed SEO system.

Use the existing folder structure when appropriate.

Suggested architecture:

src/
├── config/
│ └── seo.config.ts
├── data/
│ └── seo/
│ ├── en.json
│ ├── fr.json
│ ├── ar.json
│ └── ary.json
├── components/
│ └── seo/
│ ├── SEO.tsx
│ └── StructuredData.tsx
├── hooks/
│ └── useSEO.ts
├── utils/
│ └── seo/
│ ├── metadata.ts
│ ├── canonical.ts
│ ├── hreflang.ts
│ └── structuredData.ts
└── types/
└── seo.types.ts

scripts/
├── generate-sitemap.ts
└── validate-seo.ts

public/
├── robots.txt
└── sitemap.xml

Adapt this architecture to the existing application.
Avoid unnecessary abstractions.

Create a centralized configuration containing:

- Website name
- Production URL
- Default language
- Supported languages
- Publisher
- Default title
- Default description
- Default social image
- Default robots directives
- Available public routes
- Destination slugs

Use TypeScript interfaces or types such as:

type SEOLocale = "en" | "fr" | "ar" | "ary";

interface SEOData {
title: string;
description: string;
h1: string;
primaryKeyword: string;
secondaryKeywords: string[];
searchIntent?: string;
image?: string;
imageAlt?: string;
noIndex?: boolean;
}

Keep research keywords separate from actual HTML metadata.

The primary and secondary keywords are for editorial guidance,
content planning and keyword mapping.

Never output them as a meta keywords tag.

Avoid sending large keyword research datasets to the client.
Store editorial-only data outside the production bundle when
possible.

============================================================ 5. MULTILINGUAL KEYWORD STRATEGY
============================================================

Create relevant SEO data in English, French, Arabic and Darija.

Use natural language appropriate to each audience.

Avoid literal machine translations and keyword stuffing.

Research relevant search terms using Google Search and
available SEO tools if web access is available.

Never invent keyword search volumes, ranking positions,
difficulty scores or traffic statistics.

If research tools are unavailable, use relevant seed keywords
and explicitly identify them as unverified suggestions.

ENGLISH KEYWORD TOPICS:

- Morocco travel guide
- Visit Morocco
- Morocco tourism
- Best places to visit in Morocco
- Morocco AI travel guide
- Morocco travel assistant
- Moroccan cities
- Morocco tourist attractions
- Morocco itinerary
- Morocco virtual tour
- Morocco 360 virtual tour
- Morocco VR experience
- Moroccan culture
- Moroccan history
- Morocco interactive map
- Moroccan medinas
- Things to do in Morocco
- Morocco hidden gems
- AI travel planner Morocco
- Morocco travel chatbot
- Moroccan food guide
- Morocco historical monuments

FRENCH KEYWORD TOPICS:

- Guide touristique Maroc
- Visiter le Maroc
- Tourisme au Maroc
- Que visiter au Maroc
- Meilleures destinations au Maroc
- Que faire au Maroc
- Carte interactive du Maroc
- Guide touristique intelligent Maroc
- Intelligence artificielle Maroc
- Visite virtuelle Maroc
- Patrimoine culturel marocain
- Voyage au Maroc
- Villes touristiques du Maroc
- Assistant voyage Maroc
- Découvrir le Maroc
- Gastronomie marocaine

ARABIC KEYWORD TOPICS:

- السياحة في المغرب
- دليل سياحي المغرب
- أفضل الأماكن السياحية في المغرب
- اكتشف المغرب
- مدن المغرب
- خريطة المغرب التفاعلية
- السياحة الداخلية بالمغرب
- المعالم السياحية في المغرب
- الثقافة المغربية
- التراث المغربي
- الذكاء الاصطناعي المغربي
- مرشد سياحي ذكي
- جولة افتراضية في المغرب
- أجمل مدن المغرب
- السفر إلى المغرب
- المطبخ المغربي

MOROCCAN DARIJA KEYWORD TOPICS:

- فين نمشي فالمغرب
- فين نسافر فالمغرب
- أحسن بلايص فالمغرب
- شنو نزور فالمغرب
- فين ندوز العطلة
- شنو كاين فمراكش
- فين ناكل فكازا
- fin nemchi f lmaghrib
- fin nsafr f lmaghrib
- chno nzour f marrakech

BRAND KEYWORDS:

- IA BLADI
- IABLADI
- iabladi.ma
- Bladi AI
- Bladi IA
- IA Bladi Maroc
- بلادي
- GoToDev
- GoToDev IA Bladi

Use these topics naturally where relevant.

Do not add unrelated keywords simply to increase keyword count.

============================================================ 6. DESTINATION-SPECIFIC SEO
============================================================

Implement unique SEO data for every existing destination.

Expected destinations:

1. Rabat
2. Casablanca
3. Marrakech
4. Tangier
5. Fes
6. Tetouan
7. Agadir
8. Meknes
9. Chefchaouen
10. Essaouira
11. Ouarzazate
12. Oujda
13. Laayoune
14. Dakhla
15. Errachidia
16. Merzouga
17. Al Hoceima
18. Nador
19. Kenitra
20. El Jadida
21. Safi
22. Beni Mellal
23. Ifrane
24. Taza
25. Tiznit

Use the existing destination dataset as the source of truth.
Preserve existing identifiers and slugs whenever possible.

For each destination and supported published language, create:

- Unique SEO title
- Unique meta description
- Primary keyword
- Relevant secondary keywords
- H1 heading
- Accurate introductory content
- Relevant landmark names
- Image alt descriptions
- Open Graph title
- Open Graph description
- Social image reference
- Canonical URL
- Relevant structured data
- Internal links to related destinations

Example SEO data:

{
"home": {
"title": "Morocco Travel Guide & 360° Virtual Tours | IA BLADI",
"description": "Discover 25 Moroccan destinations with IA BLADI. Explore historic medinas, local food and 360° virtual tours with multilingual AI travel guides.",
"h1": "Explore Morocco with Your AI Travel Guide",
"primaryKeyword": "Morocco travel guide",
"secondaryKeywords": [
"Morocco tourism",
"Morocco virtual tour",
"Moroccan culture",
"Morocco AI travel guide"
]
},
"destinations": {
"marrakech": {
"title": "Marrakech Travel Guide & Virtual Tour | IA BLADI",
"description": "Explore Marrakech with an AI guide. Discover Jemaa el-Fnaa, the historic medina, traditional souks and Moroccan cuisine.",
"h1": "Discover Marrakech",
"primaryKeyword": "Marrakech travel guide",
"secondaryKeywords": [
"Things to do in Marrakech",
"Jemaa el-Fnaa",
"Marrakech medina",
"Marrakech virtual tour",
"Marrakech attractions"
]
},
"rabat": {
"title": "Rabat Travel Guide & Virtual Tour | IA BLADI",
"description": "Discover Rabat with IA BLADI. Explore Hassan Tower, the Kasbah of the Udayas and Morocco's capital through interactive city guides.",
"h1": "Discover Rabat",
"primaryKeyword": "Rabat travel guide",
"secondaryKeywords": [
"Things to do in Rabat",
"Hassan Tower",
"Kasbah of the Udayas",
"Rabat attractions",
"Rabat virtual tour"
]
}
}
}

Implement all destinations, not only these examples.

Ensure geographical and historical accuracy.

Do not fabricate attractions, reviews, opening hours, prices,
ratings, addresses or historical information.

Do not describe AI-generated panoramas as photographs or
verified real-world captures.

============================================================ 7. IMPLEMENT DYNAMIC SEO METADATA
============================================================

Create a reusable SEO component or framework-compatible
metadata solution.

Inspect the installed React version before choosing an approach.

Use native React metadata functionality when appropriate,
or a maintained compatible head-management library if needed.

Do not install conflicting dependencies.

Example usage:

<SEO
  title={seo.title}
  description={seo.description}
  canonical={canonical}
  image={seo.image}
  imageAlt={seo.imageAlt}
  locale={locale}
  structuredData={structuredData}
/>

Automatically manage:

- Document title
- Meta description
- Canonical URL
- Robots directives
- Open Graph title
- Open Graph description
- Open Graph URL
- Open Graph image
- Open Graph image alt
- Open Graph locale
- Twitter title
- Twitter description
- Twitter image
- Twitter image alt
- HTML lang attribute
- HTML dir attribute
- JSON-LD structured data
- Hreflang links

Requirements:

- Update metadata on route changes.
- Update metadata on language changes.
- Support direct URL navigation.
- Support browser back and forward navigation.
- Remove stale metadata on navigation.
- Prevent duplicate HTML head elements.
- Use absolute production URLs for canonical and social images.
- Escape and serialize dynamic metadata safely.
- Never inject unsanitized user or AI-generated HTML.

Do not rely exclusively on client-side metadata updates for
SEO-critical public pages.

============================================================ 8. SEO-FRIENDLY ROUTING
============================================================

Inspect the current routing implementation.

Create or improve public, crawlable destination routes while
preserving the existing interactive experience.

Recommended structure:

https://iabladi.ma/
https://iabladi.ma/fr/
https://iabladi.ma/ar/

https://iabladi.ma/marrakech
https://iabladi.ma/fr/marrakech
https://iabladi.ma/ar/marrakech

https://iabladi.ma/rabat
https://iabladi.ma/fr/rabat
https://iabladi.ma/ar/rabat

Use the existing URL convention if it is already consistent.

If the application already uses /en/ routes, preserve them
and avoid creating duplicate English URLs.

Do not create both indexable / and /en/ homepages containing
identical English content.

Each public destination URL must:

- Load correctly when opened directly.
- Work after refreshing the browser.
- Display the correct destination.
- Display the correct language.
- Have unique metadata.
- Have a self-referencing canonical URL.
- Have meaningful visible destination content.
- Allow access to the existing AI and VR experience.

If the project currently uses city selection through modals
or state only, integrate URL-based navigation without breaking
the existing UX.

Preserve deep links where possible.

Do not use hash-based URLs for new indexable destination pages.

Unknown destinations must return a proper 404 response where
supported by the deployment platform.

Avoid soft 404 pages.

============================================================ 9. MULTILINGUAL SEO AND HREFLANG
============================================================

Implement correct international SEO.

Use appropriate language codes:

- en
- fr
- ar
- ary for Moroccan Darija in application data and HTML where valid

Use supported Google hreflang values according to current
official Google documentation.

Do not assume Google supports every BCP 47 language code
for hreflang.

For Moroccan Darija, verify the appropriate implementation.
Do not create invalid or misleading alternate links.

Example for published translated pages:

<link
  rel="alternate"
  hreflang="en"
  href="https://iabladi.ma/marrakech"
/>

<link
  rel="alternate"
  hreflang="fr"
  href="https://iabladi.ma/fr/marrakech"
/>

<link
  rel="alternate"
  hreflang="ar"
  href="https://iabladi.ma/ar/marrakech"
/>

<link
  rel="alternate"
  hreflang="x-default"
  href="https://iabladi.ma/marrakech"
/>

Requirements:

- Include reciprocal hreflang references.
- Include self-referencing hreflang.
- Use absolute URLs.
- Reference only real published pages.
- Set dir="rtl" for Arabic and Arabic-script Darija.
- Set dir="ltr" for English and French.
- Preserve the active destination when changing language.
- Do not automatically redirect search crawlers based on IP.
- Do not create empty translated pages.
- Do not create indexable Darija pages if only the chatbot
  supports Darija and the page itself is not translated.

============================================================ 10. IMPLEMENT STATIC PRERENDERING
============================================================

This is a high-priority requirement.

The website currently uses React and Vite, which may serve an
empty root element in the initial HTML response.

Implement a build-time prerendering or static generation strategy
compatible with the existing project and deployment environment.

Evaluate:

- Existing SSR or SSG support
- Vite-compatible static generation
- React server rendering
- Build-time prerendering using a compatible maintained solution
- Browser-based prerendering where necessary

Choose the simplest reliable approach for the existing stack.

Do not migrate to Next.js.

The generated production build should contain meaningful HTML
for each public indexable page before JavaScript executes.

Expected output example:

dist/
├── index.html
├── marrakech/
│ └── index.html
├── rabat/
│ └── index.html
├── fr/
│ ├── index.html
│ ├── marrakech/
│ │ └── index.html
│ └── rabat/
│ └── index.html
├── ar/
│ ├── index.html
│ ├── marrakech/
│ │ └── index.html
│ └── rabat/
│ └── index.html
├── sitemap.xml
└── robots.txt

Adapt to the actual URL structure.

Each prerendered page must contain:

- Correct title
- Unique meta description
- Correct canonical URL
- Correct language attributes
- Valid structured data
- Visible H1
- Relevant destination content
- Crawlable internal links

Ensure:

- React hydration works correctly.
- No hydration mismatches.
- Browser-only APIs are handled safely.
- No server-side window or localStorage errors.
- No WebGL initialization during server rendering.
- No microphone or camera permissions during prerendering.
- No AI requests during prerendering.
- No private user data in generated HTML.
- No unnecessary 8K image downloads during build.

The HTML shown to search engines must represent the same
content provided to real users.

Do not implement crawler-specific cloaking.

============================================================ 11. STRUCTURED DATA AND JSON-LD
============================================================

Improve the existing JSON-LD system using Schema.org.

Homepage:

- WebSite
- WebApplication
- Organization
- WebPage

Destination pages:

- WebPage
- TouristDestination
- BreadcrumbList

Where appropriate and supported by visible content:

- TouristAttraction
- Place
- ImageObject
- ItemList

Use stable @id references.

Examples:

https://iabladi.ma/#website
https://iabladi.ma/#webapp
https://gotodev.ma/#organization
https://iabladi.ma/marrakech#destination

Requirements:

- Preserve GoToDev as publisher.
- Preserve the IA BLADI brand.
- Use accurate descriptions.
- Use valid Schema.org properties.
- Use real assets and URLs.
- Keep data consistent with visible page content.
- Prevent duplicate structured data.
- Validate generated JSON-LD.
- Safely serialize JSON-LD into HTML.

Never invent:

- Ratings
- Reviews
- Testimonials
- Prices
- Business addresses
- Coordinates
- Social media accounts
- Awards
- Opening hours

Do not add FAQPage markup solely to obtain rich results.

Do not claim that adding Schema.org automatically guarantees
Google rich results.

============================================================ 12. GENERATE ROBOTS.TXT
============================================================

Inspect any existing robots.txt before editing it.

For a public production website, start with:

User-agent: \*
Allow: /

Sitemap: https://iabladi.ma/sitemap.xml

Adapt it only to real routes and requirements.

Important:

- Do not block required JavaScript.
- Do not block required CSS.
- Do not block public images.
- Do not block public destination pages.
- Do not use robots.txt as an authentication mechanism.
- Do not accidentally prevent production indexing.
- Preserve legitimate existing crawler restrictions.

Keep development and preview environments from being indexed
using appropriate environment-specific configuration.

============================================================ 13. AUTOMATIC SITEMAP GENERATION
============================================================

Create a script that automatically generates sitemap.xml
during the production build.

Use actual published routes and destination data.

Include:

- Homepage
- Published language homepages
- All indexable destinations
- All published translated destination pages
- Other legitimate public content pages

Exclude:

- API endpoints
- Admin pages
- Authentication pages
- Private routes
- Chat sessions
- Search filter combinations
- Duplicate URLs
- Redirects
- 404 pages
- Noncanonical URLs
- Noindex pages

Requirements:

- Valid XML.
- Absolute HTTPS URLs.
- Consistent canonical URL format.
- Correct XML escaping.
- No duplicate entries.
- Include lastmod only when a genuine modification date exists.
- Do not automatically assign today's date to every page.
- Do not manually hardcode the destination list twice.

Update package.json scripts where necessary.

The sitemap must always be synchronized with the actual
production routes.

============================================================ 14. OPEN GRAPH AND SOCIAL SHARING
============================================================

Inspect the current assets inside public/ and src/assets/.

Use existing suitable images.

Recommended social image dimensions:

1200 x 630 pixels.

If suitable assets exist, generate optimized social sharing
images using existing project assets and compatible tooling.

Create a brand-consistent social sharing image featuring:

- IA BLADI branding
- Existing Moroccan AI character
- Existing Moroccan visual identity
- Relevant destination imagery

Prefer the existing original logo and characters.

Create destination-specific social images where practical.

Recommended structure:

public/
└── images/
└── og/
├── home.jpg
├── marrakech.jpg
├── rabat.jpg
└── ...

Use:

<meta name="twitter:card" content="summary_large_image" />

Only use this when a suitable landscape image exists.

Ensure:

- Social images are publicly accessible.
- Correct image dimensions are declared.
- Correct MIME types are declared.
- Images have descriptive alt text.
- URLs are absolute.
- No nonexistent asset paths.
- No broken image references.

If assets cannot be generated, keep the existing valid image
and report the remaining work.

============================================================ 15. PERFORMANCE AND CORE WEB VITALS
============================================================

The application contains large 8K equirectangular panoramas,
interactive AI guides and Three.js assets.

Optimize loading without reducing the quality of the actual
VR experience.

Implement where appropriate:

- React.lazy()
- Dynamic imports
- Route-level code splitting
- Lazy loading of Three.js
- Lazy loading of WebXR components
- Lazy loading of noncritical AI components
- Lazy loading of destination images
- Responsive images
- Modern WebP or AVIF derivatives
- Explicit image width and height
- Optimized font loading
- Efficient caching when supported
- Correct loading priority for the LCP image
- Stable loading placeholders

IMPORTANT:

- Never download every 8K panorama on the homepage.
- Load full-resolution panoramas only when needed.
- Preserve the original 8192 x 4096 VR assets.
- Preserve the equirectangular aspect ratio.
- Generate smaller preview images when useful.
- Do not upscale low-resolution images unnecessarily.
- Do not compress original assets destructively.
- Do not lazy-load the primary above-the-fold LCP image.
- Avoid initializing microphone permissions automatically.
- Dispose unused Three.js textures and resources safely.

Performance targets:

- LCP: 2.5 seconds or less
- INP: 200 milliseconds or less
- CLS: 0.1 or less

Treat these as optimization targets, not guaranteed results.

Measure performance using available tools.

Do not invent Lighthouse scores or real-user metrics.

============================================================ 16. SEMANTIC HTML AND VISIBLE CONTENT
============================================================

Audit the current React components for semantic HTML.

Where appropriate, use:

- header
- nav
- main
- section
- article
- footer
- h1
- h2
- h3
- figure
- figcaption
- a
- button

Ensure:

- A clear primary H1 on each public page.
- Logical heading hierarchy.
- Meaningful link text.
- Descriptive image alt attributes.
- Empty alt attributes for decorative images.
- Keyboard-accessible navigation.
- Accessible language switcher.
- Accessible destination links.
- Crawlable links using real href attributes.

For the interactive map:

Provide a useful visible destination directory or an existing
design-compatible navigation component that links to each city.

Google and normal visitors should be able to discover all
destinations without interacting with an SVG map, canvas,
WebGL scene or chatbot.

Do not create hidden SEO text.

Do not add artificial paragraphs only for keyword density.

Preserve the current visual design and integrate content
naturally into the existing interface.

============================================================ 17. DEPLOYMENT COMPATIBILITY
============================================================

Inspect the actual deployment platform.

Check for:

- vercel.json
- netlify.toml
- nginx.conf
- Dockerfile
- Existing hosting configuration
- SPA fallback rules

Ensure:

- Prerendered HTML takes priority over SPA fallback rules.
- Direct destination URLs work.
- Page refreshes work.
- Static assets load correctly.
- Sitemap is served correctly.
- Robots.txt is served correctly.
- Canonical URLs match production routing.
- Unknown public pages can return proper HTTP 404 responses.

Do not modify unrelated infrastructure.

Do not deploy automatically.

============================================================ 18. AUTOMATED SEO VALIDATION
============================================================

Create a reusable SEO validation script.

Add a command compatible with the existing package manager,
for example:

npm run seo:check

Validate every generated public page for:

- Missing title
- Duplicate title
- Missing meta description
- Duplicate meta description
- Missing canonical
- Duplicate canonical tags
- Incorrect canonical URL
- Invalid hreflang links
- Broken internal links
- Missing images
- Invalid JSON-LD
- Missing HTML language
- Incorrect RTL direction
- Missing primary heading
- Empty rendered content
- Duplicate metadata
- Invalid sitemap entries
- Unexpected noindex directives
- Obsolete meta keywords tags

Report warnings separately from critical errors.

Fail validation on genuinely critical SEO errors.

Do not fail solely because a title exceeds a fixed character
count or because an optional metadata field is absent.

============================================================ 19. BUILD AND TEST
============================================================

After implementing all changes:

1. Run the existing type-check command.
2. Run lint.
3. Run relevant automated tests.
4. Run the production build.
5. Run the SEO validation script.
6. Start the production preview server.
7. Verify the generated HTML before JavaScript execution.
8. Verify the rendered HTML after JavaScript execution.
9. Test English, French and Arabic navigation.
10. Test Darija functionality.
11. Test direct destination URLs.
12. Test route refreshes.
13. Test browser back and forward navigation.
14. Verify the interactive map.
15. Verify the AI chat interface.
16. Verify the VR launcher.
17. Check browser console errors.
18. Verify robots.txt and sitemap.xml.
19. Check that the homepage does not request all VR images.
20. Verify that no existing feature has been broken.

Use Playwright or other available browser automation tools
when available.

Fix errors introduced by your implementation before finishing.

If a test requires real credentials, external services or a
physical VR headset, clearly report it as unverified.

Do not claim that tests passed without running them.

============================================================ 20. DOCUMENTATION
============================================================

Create:

docs/SEO.md

Include:

- SEO architecture
- SEO configuration
- How metadata is generated
- How to add a new destination
- How to add a new language
- How to update titles and descriptions
- How to manage keyword research
- How prerendering works
- How sitemap generation works
- How to generate social sharing images
- How to run SEO validation
- How to verify Google Search Console
- How to submit the sitemap
- How to inspect indexed pages
- How to verify structured data
- How to monitor Core Web Vitals
- Any remaining limitations

Also document these verification URLs:

https://iabladi.ma/robots.txt
https://iabladi.ma/sitemap.xml
https://search.google.com/search-console
https://pagespeed.web.dev/
https://search.google.com/test/rich-results
https://validator.schema.org/

============================================================ 21. FINAL ACCEPTANCE CRITERIA
============================================================

The implementation is complete when:

[ ] Obsolete meta keywords have been removed.
[ ] Existing UI and functionality are preserved.
[ ] Centralized SEO configuration exists.
[ ] Multilingual SEO data exists.
[ ] Every existing destination has unique SEO metadata.
[ ] Public destination routes are crawlable.
[ ] Canonical URLs are correct.
[ ] Eligible translated pages have valid hreflang.
[ ] Public pages contain meaningful initial HTML.
[ ] JSON-LD is valid.
[ ] Open Graph metadata works.
[ ] Twitter metadata works.
[ ] robots.txt exists.
[ ] sitemap.xml is generated automatically.
[ ] 8K VR panoramas are loaded on demand.
[ ] SEO validation is implemented.
[ ] Production build succeeds.
[ ] No new TypeScript errors.
[ ] No new runtime errors.
[ ] SEO documentation is complete.

============================================================ 22. FINAL RESPONSE
============================================================

After completing the implementation, provide:

1. Summary of the original SEO problems.
2. Summary of implemented improvements.
3. List of created files.
4. List of modified files.
5. Dependencies added and why.
6. Number of generated indexable pages.
7. Number of sitemap URLs.
8. Supported languages.
9. Build and validation results.
10. Performance measurements, if available.
11. Remaining issues or unverified features.
12. Manual steps required after deployment.

Provide a concise table showing what was completed,
what was verified and what remains.

Do not give fabricated SEO scores.
Do not promise Google rankings.

Start by inspecting the repository, create a short implementation
plan, then proceed directly with implementation and verification.

Do not stop after the audit or planning phase.
Continue until all feasible requirements are implemented and
tested.
