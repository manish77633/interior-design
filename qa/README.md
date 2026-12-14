# Local QA and reference comparison

- The 390 px and 1280 px captures are saved at [mobile](../phase-8-home-390.png) and [desktop](../phase-8-home-1280.png). Layout and catalog navigation were also checked at 768 px and 1440 px.
- The desktop build follows the supplied reference's hero, 5×2 category grid, side-by-side promotions, site-visit banner, tall room cards, video, filters, editorial sections and FAQ rhythm. Mobile moves the two-row category strip above the hero and uses scrollable galleries, two-column design cards and overlapping editorial images.
- The current assets are labelled concept imagery. The site-visit illustration is an original AI-generated residential exterior, rather than a claimed showroom location. The silent concept reel can be replaced with a project video through the admin setting.
- Store promotions, countdowns, comparison work, reviews and supplier logos depend on actual content. The current preview omits unprovided offers, unverified comparisons, reviews and logos. The request-a-visit CTA uses the same enquiry form as the rest of the site.

## Verified

Next.js production build and lint, TypeScript API build, Prisma migration on local MariaDB, both npm dependency audits, responsive navigation, category search, valid detail routes and HTTP 404s, admin authentication and CRUD, upload validation, private photo access, enquiry submission and idempotent retry, admin status changes, keyboard comparison controls, and video playback.

A public upload's SHA-256 checksum matched after the local API restarted. An authenticated admin could still retrieve a private enquiry photo after the same restart. Production storage persistence, DNS, TLS and backup restoration still require the Hostinger environment.

Lighthouse mobile on the local production build reported **98 Performance, 100 Accessibility and 100 SEO**. Scores depend on the browser and deployment environment. Dynamic responses are sent without browser caching so published changes are available immediately.
