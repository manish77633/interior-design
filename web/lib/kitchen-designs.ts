import { productRenderGallery } from "./product-render-gallery";
import type { CatalogProject } from "./api";

const concepts = [
  {
    slug: "blue-and-white-breakfast-kitchen",
    name: "Blue and White Breakfast Kitchen",
    description:
      "Blue base cabinets meet white overhead storage, with a breakfast counter and warm lighting beneath the wall units.",
    finish: "Muted blue and white",
    views: [
      "Kitchen and breakfast counter",
      "Long cabinet run",
      "Corner worktop and wall cabinets",
      "Tall storage and appliance niches",
    ],
  },
  {
    slug: "walnut-and-charcoal-modular-kitchen",
    name: "Walnut and Charcoal Modular Kitchen",
    description:
      "Walnut-look base cabinets contrast with charcoal overhead units and a dark worktop. Warm spots pick out the upper cabinets.",
    finish: "Walnut-look and charcoal",
    views: [
      "Main worktop and cabinet elevation",
      "Angled view of the cooking counter",
      "Sink and side window",
      "Tall cabinet frontage",
    ],
  },
  {
    slug: "light-greige-kitchen-with-island",
    name: "Light Greige Kitchen with Island",
    description:
      "Light greige cabinet fronts, a pale worktop and a separate island create a consistent finish. Low-level lighting traces the cabinet bases.",
    finish: "Light greige with pale worktops",
    views: [
      "Wide view of the island and cabinets",
      "Island from the opposite side",
      "Cooking surface and wall storage",
      "Cabinet run and appliance housing",
    ],
  },
  {
    slug: "ivory-kitchen-with-black-worktops",
    name: "Ivory Kitchen with Black Worktops",
    description:
      "Ivory cabinetry frames black worktops, with warm accent lighting and tall slots for built-in appliances.",
    finish: "Ivory with black worktops",
    views: [
      "Wide view into the kitchen",
      "Cabinet frontage and refrigerator",
      "Counter and warm spotlights",
      "Built-in appliance column",
    ],
  },
  {
    slug: "sage-green-kitchen-with-lit-backsplash",
    name: "Sage Green Kitchen with Lit Backsplash",
    description:
      "Muted green cabinetry wraps the room, with a warm-lit backsplash, dark handles and open wood-tone shelves.",
    finish: "Muted green and warm wood tones",
    views: [
      "Front view of the wraparound kitchen",
      "Angled view of upper and lower cabinets",
      "Open shelving and backsplash",
      "Close-up of cabinets and backsplash",
    ],
  },
  {
    slug: "taupe-kitchen-with-glass-display",
    name: "Taupe Kitchen with Lit Glass Display",
    description:
      "Glossy taupe fronts sit next to an illuminated display cabinet. Soft lighting along the base outlines the main cabinet run.",
    finish: "Glossy taupe with dark accents",
    views: [
      "Wide view of the display and counter",
      "Illuminated glass display and cabinets",
      "Corner worktop with base lighting",
      "Tall built-in appliance units",
    ],
  },
  {
    slug: "champagne-kitchen-with-display-niches",
    name: "Champagne Kitchen with Display Niches",
    description:
      "Champagne-toned cabinet fronts and broad drawers sit below a run of overhead cabinets with lit display niches.",
    finish: "Champagne and warm metallic accents",
    views: [
      "Front view of the main cabinet run",
      "Angled view and lit tall niche",
      "Side cabinetry and display niches",
      "Cooking zone and overhead storage",
    ],
  },
  {
    slug: "graphite-kitchen-with-glossy-upper-cabinets",
    name: "Graphite Kitchen with Glossy Upper Cabinets",
    description:
      "Graphite base cabinets contrast with light glossy overhead doors and a pale backsplash. An uninterrupted dark band defines the cooking zone.",
    finish: "Graphite and light gloss",
    views: [
      "Wide view of both cabinet runs",
      "Angled view of the corner worktop",
      "Cooking zone and glossy upper doors",
      "Straight-on view of the end run",
    ],
  },
];

export const kitchenDesigns: CatalogProject[] = concepts.map(
  (concept, index) => {
    const base = `/designs/kitchens/kitchen-${index + 1}`;
    return {
      slug: concept.slug,
      name: concept.name,
      description: concept.description,
      categorySlug: "modular-kitchens",
      sample: true,
      ...productRenderGallery(base, concept.name),
      video: `${base}.mp4`,
      specifications: { "Shown finish": concept.finish },
    };
  },
);
