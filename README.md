# Codex Prompt: PVC Interior Work Website (Phase-wise)

**How to use:** Fill the DETAILS block. Attach both screenshots (original full size) with Phase 0. Paste one phase at a time. Move ahead only after the current phase looks right.

---

## PHASE 0: Project brief and rules

```
You are a senior UI engineer and full-stack developer. Build a website for my PVC interior work business.
I attached two screenshots of a furniture website: (1) mobile view, (2) desktop view.
Use them as the LAYOUT REFERENCE: same section order, grid, proportions, spacing rhythm,
typography hierarchy and responsive behaviour, matched as closely as possible on both views.

Do NOT copy that company's name, logo, photos, text, press logos, reviews or numbers.
All branding and content must be mine.

DETAILS
- Brand name: {{BRAND_NAME}}
- Tagline: {{TAGLINE}}
- Phone / WhatsApp: {{PHONE}}
- Email: {{EMAIL}}
- Address and service cities: {{ADDRESS}}
- Domain: {{DOMAIN}}

BUSINESS
We do PVC work. Customers do not buy online; they view designs and ask for a quote.
Categories: PVC Wall Panels, PVC Ceiling, PVC Wardrobe, Modular Kitchen, PVC Bed,
Dining Table, Tables (study / coffee / TV unit).
Customers can contact us directly on WhatsApp or submit an enquiry through the contact or Get Free Quote form. Do not build wishlist, saved items, cart, checkout, or online payments.
Prices are optional, shown as "Starting ₹X / sq ft" only when set in the database.

STACK
- Monorepo: /web = Next.js (App Router) + React + TypeScript + Tailwind CSS
- /api = Node.js + Express + TypeScript
- MySQL (Hostinger) with Prisma
- GSAP + ScrollTrigger, Framer Motion, Lenis (smooth scroll), Embla (carousels)
- Hosting: Hostinger Node.js Web Apps

RULES
- Mobile first. Check at 390, 768, 1280 and 1440 px.
- No invented reviews, customer counts, awards or press mentions. Use clearly marked
  placeholders, and hide a section when it has no real data.
- All text and images come from one typed content file first, later from the API.
- After each phase: run the build, fix all errors, screenshot at 390 and 1280 px,
  compare with my screenshots, fix differences, then list what still differs.
- Stop after each phase and wait for me.

Reply with the folder structure and your plan only. No code yet.
```

---

## PHASE 1: Design system

```
Create the design tokens in Tailwind and a /styleguide page. Sample exact colours from the
screenshots; starting values:
- Background #FFFFFF, soft band #FDF3EA, light panel #FAF9F8
- Accent orange #E8691E, text #2F2F2F, muted #777777, border #EEEEEE
- Dark store card #14202B, discount green #3BA55D
Fonts (next/font), closest match to the screenshots: "Manrope" for UI and headings,
"Playfair Display" only for display text inside banners.
Section titles: centred, weight 500, about 24px desktop / 16px mobile, muted subtitle below.
Container: max-width 1160px desktop, 12px side padding mobile.
Radius 4 to 8px, very light shadows, lots of white space.
Components: Button, SectionHeading, CategoryTile, ProductCard, PromoCard, Carousel
(round white arrows, dot or line indicators), Accordion, Modal, Input.
```

---

## PHASE 2: Header and footer

```
DESKTOP header, in this order:
1. Thin top strip: left tabs (PVC Work | Home Interior | Bulk Order),
   right links (phone | Become a Partner | Track Enquiry | Help).
2. Logo left, wide search box centre, icon + label actions right
   (Our Work, WhatsApp, Get Free Quote).
3. Single row of category links, last one highlighted in accent colour.
Sticky on scroll; top strip collapses smoothly.

MOBILE header:
1. Hamburger + logo left, WhatsApp and Get Free Quote actions right.
2. Full width search box.
3. Horizontally scrolling category tabs.
Hamburger opens an animated drawer.

FOOTER: long SEO text block about our PVC work with H2/H3 sub-headings per category and
material (PVC panel, UPVC, WPC, PVC foam board), then links, contacts, social, copyright.
Add a floating WhatsApp button bottom right.
```

---

## PHASE 3: Home page, sections 1 to 7

Sizes are estimates at 1280px desktop width. The screenshots are the final authority.

```
1. HERO slider: desktop about 1160x500 with arrows; mobile about 2:1 with line indicators.
   Heading, small subtitle, pill button on the left of the banner.
   Below it an offer strip (#FDF3EA): countdown | free site visit | warranty | offer.
   Show countdown and offer only if a real offer is set.

2. "Everything for Your Home": desktop 5 columns x 2 rows, image about 220x250, uppercase
   label below. Mobile: small square tiles in 2 rows with horizontal scroll, placed directly
   under the header, ABOVE the hero.
   Items: Wall Panels, PVC Ceiling, Wardrobes, Modular Kitchen, Beds, Dining Tables,
   TV Units, Study Tables, Coffee Tables, Cabinets.

3. "Explore Our Exclusive Deals": soft band, two banners side by side (about 16:10).
   Mobile: one-card slider with dots.

4. Showroom / site visit banner: large night-time exterior image (about 1120x650) with
   heading and orange "Book a Free Site Visit" button.
   Mobile: image on top, dark navy card below with centred text and button.

5. "PVC Interiors for Every Room": 3 tall cards (about 355x650) with arrow; labels
   Living Room, Bedroom, Kitchen with underlined "EXPLORE NOW". Mobile: 1.3 cards visible.

6. Wide brand video banner (about 1120x455), autoplay muted loop, pause and mute buttons,
   centred two-line caption.

7. "Top Trending Designs": tabs All, Wall, Ceiling, Wardrobe, Kitchen, Bed, Table.
   Desktop 3-card carousel; mobile 2x2 grid. Card: image, 2-line title, rating only if
   real, starting price only if set, "Get Quote".
```

---

## PHASE 4: Home page, sections 8 to 15

```
8.  Lifestyle banner (about 1120x420) with centred caption, then 3 small promo banners
    (about 415x208) in a carousel. Mobile: two stacked sliders.
9.  "See Before You Choose": tall video/image cards in a horizontal carousel
    (first about 830x1470 on desktop, next one peeking), caption bar at the bottom.
    First card: dark background with my logo and six icon+text USPs from the content file.
    Mobile: about 1.3 cards visible.
10. Editorial collage: smaller portrait image with title, text and link on the left,
    larger landscape image on the right. Mobile: large image with small one overlapping.
11. "The Values That Define {{BRAND_NAME}}": 4 tall cards (about 245x590) labelled
    Team, Workmanship, Design, Durability. Mobile: 2x2 grid.
12. Room story panel on light background: large image left (about 610x460), portrait image
    with caption and link on the right. Mobile: overlapping layout.
13. "Your Most-Loved Picks": large cards (about 750x650, next one peeking).
    Mobile: 2 small cards with indicator.
14. "Materials We Trust": two-row auto-scrolling logo ticker (this takes the place of the
    press section). Only logos I provide.
15. "Their Words, Our Pride": soft band, 3 review cards (square photo, name, city, stars,
    date, text), View All button. Real reviews from the database only.
Then FAQ: centred uppercase heading with small accent underline, 10 accordion rows about
PVC material, water and termite resistance, fire safety, cost, time, warranty, cleaning,
customisation, measurement and payment. Draft answers and mark each "TO VERIFY".
```

---

## PHASE 5: Animations and Before/After

```
Add a "Before & After" section after section 7:
- Draggable comparison slider (mouse, touch, keyboard) with BEFORE and AFTER labels
- Tabs: Wall, Ceiling, Kitchen, Wardrobe
- On first view the handle sweeps once left to right to show it can be dragged
- Desktop: an extra GSAP pinned block where scrolling wipes "before" into "after"
- Before and after photos must be of the same real site and angle

Motion:
- Lenis smooth scroll synced with GSAP ScrollTrigger
- Section headings fade and rise; cards stagger in
- Images reveal with clip-path; gentle parallax on big banners
- Framer Motion for drawer, tabs, accordion, modal, hover and page transitions
- Hover: image scale 1.04, 500ms ease
- Animate only transform, opacity and clip-path; respect prefers-reduced-motion;
  clean up all triggers on route change; no layout shift.
```

---

## PHASE 6: Backend and database

```
Build /api with Express + Prisma + MySQL.
Tables: admin_users, categories, projects (designs), project_images, before_after,
banners, reviews, faqs, enquiries, settings.
Public: GET home content, categories, projects (filter, search, pagination), project by slug;
POST enquiry.
Admin: login (bcrypt + JWT in httpOnly cookie), CRUD for all content, image upload,
enquiry list with status.
Security: zod validation, helmet, CORS limited to my domain, rate limit on login and
enquiry, spam honeypot, upload type and size checks.
Store uploads in a folder set by UPLOAD_DIR that survives redeploys.
Add migrations, seed data marked as sample, and .env.example. Never hardcode secrets.
```

---

## PHASE 7: Inner pages and admin panel

```
Pages: category listing (filters), design detail (gallery, specs, Get Quote form),
Our Work, About, Contact, Get Quote (name, phone, city, work type, area, photos),
privacy policy, 404.
/admin panel: dashboard, manage everything in the database, view enquiries.
Connect the web app to the API, with loading and empty states.
SEO: metadata, Open Graph, sitemap, robots, LocalBusiness and FAQ schema, alt text.
Use the same design system.
```

---

## PHASE 8: QA and Hostinger deployment

```
1. Visual QA with Playwright at 390 and 1280 px, section by section against my screenshots.
   Fix spacing, font size and alignment differences.
2. Performance: next/image, WebP/AVIF, lazy video with poster. Target Lighthouse mobile
   85+ performance, 90+ accessibility and SEO.
3. Test enquiry form, admin CRUD, uploads and broken links.
4. Check Hostinger's current docs, then write DEPLOY.md: web app on {{DOMAIN}}, API app on
   api.{{DOMAIN}}, create MySQL database, environment variables, build and start commands,
   prisma migrate deploy, SSL, backups.
5. Confirm uploaded images survive a redeploy.
```

## Local preview

See [DEPLOY.md](./DEPLOY.md) for local MySQL setup, administrator provisioning and
Hostinger configuration. The customer site is at `/`, the component library at
`/styleguide`, and the content and enquiry dashboard at `/admin`.

To enable direct WhatsApp chat, set `BUSINESS_WHATSAPP_NUMBER` in `web/.env.local`
using the country code and phone number. Restart the dev server or rebuild production.
While the number is blank, the WhatsApp entry takes visitors to the contact options.
The quote and contact pages submit to the configured API. Sample photos and design
concepts are labelled. Verified reviews, comparison pairs and supplier logos appear
only when they have been provided and published.
