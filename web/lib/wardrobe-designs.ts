import type { CatalogProject } from "./api";

const concepts = [
  {
    slug: "wardrobe-with-lit-display-and-vanity",
    name: "Wardrobe with Lit Display and Vanity",
    description:
      "Full-height taupe wardrobe doors sit beside a vertical display niche with warm lighting and a dressing counter with drawers.",
    finish: "Warm taupe",
    storage: "Full-height doors, open display shelves and dressing drawers",
    views: [
      "Wide view of the fitted wardrobe and dressing counter",
      "Dressing counter and lit shelf detail",
      "Wardrobe doors and long dark handles",
      "Angled view of the full installation",
    ],
  },
  {
    slug: "ivory-wardrobe-with-internal-drawers",
    name: "Ivory Wardrobe with Internal Drawers",
    description:
      "Flush ivory doors with long dark handles conceal shelves and a stack of pull-out drawers.",
    finish: "Ivory with dark handles",
    storage: "Open shelving and internal pull-out drawers",
    views: [
      "Full-height ivory wardrobe with doors closed",
      "Open shelving and pull-out drawers",
      "Detail of the drawer fronts",
      "Close view of the tall handles",
    ],
  },
  {
    slug: "glossy-marble-look-wardrobe",
    name: "Glossy Marble-Look Wardrobe",
    description:
      "Glossy violet-grey wardrobe fronts feature diagonal gold-toned veining for a coordinated bedroom focal point.",
    finish: "Glossy violet-grey marble look",
    storage: "Full-height enclosed wardrobe",
    views: [
      "Front view of the marble-look wardrobe",
      "Angled bedroom view",
      "Full-height glossy panels and ceiling lights",
      "Closer view of the diagonal veining",
    ],
  },
  {
    slug: "two-tone-sliding-wardrobe-with-loft",
    name: "Two-Tone Sliding Wardrobe with Loft",
    description:
      "Framed sliding doors pair contrasting neutral inserts with overhead cabinets and a side display column.",
    finish: "Two-tone grey and ivory",
    storage: "Sliding doors, overhead cabinets and side shelves",
    views: [
      "Full wardrobe with sliding doors closed",
      "Sliding door open to internal storage",
      "Shelves inside the wardrobe",
      "Wide view of loft cabinets and side column",
    ],
  },
  {
    slug: "glossy-wardrobe-with-organiser",
    name: "Glossy Wardrobe with Internal Organiser",
    description:
      "Glossy neutral fronts open to a compartmentalised interior with shelves, drawers and vertical storage bays.",
    finish: "Glossy neutral fronts and light interior",
    storage: "Internal shelves, drawers and vertical compartments",
    views: [
      "Glossy wardrobe with the doors closed",
      "Open wardrobe with shelving and drawers",
      "Close view of the storage compartments",
      "Drawer and shelf arrangement",
    ],
  },
];

export const wardrobeDesigns: CatalogProject[] = concepts.map(
  (concept, index) => {
    const base = `/designs/wardrobes/wardrobe-${index + 1}`;
    const [image, ...gallery] = concept.views.map((alt, frame) => ({
      src: `${base}-${frame + 1}.webp`,
      alt,
    }));

    return {
      slug: concept.slug,
      name: concept.name,
      description: concept.description,
      categorySlug: "wardrobes",
      sample: true,
      image,
      gallery,
      video: `${base}.mp4`,
      specifications: {
        "Shown finish": concept.finish,
        "Storage layout": concept.storage,
      },
    };
  },
);
