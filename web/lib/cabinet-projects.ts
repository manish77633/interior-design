import type { CatalogProject } from "./api";

const concepts = [
  {
    slug: "champagne-kitchen-glass-display-tower",
    name: "Champagne Kitchen with Glass Display Tower",
    description:
      "A tall, dark-framed glass cabinet adds illuminated display shelves beside the glossy champagne kitchen cabinets.",
    categorySlug: "modular-kitchens",
    finish: "Glossy champagne with dark-framed glass",
    configuration: "Tall display cabinet with integrated shelf lighting",
  },
  {
    slug: "champagne-worktop-and-storage-cabinets",
    name: "Champagne Worktop and Storage Cabinets",
    description:
      "Glossy champagne cabinets frame a pale worktop and stone-look backsplash, with a dark glass band across the upper units.",
    categorySlug: "modular-kitchens",
    finish: "Glossy champagne and dark glass",
    configuration: "Upper and lower kitchen storage around the worktop",
  },
  {
    slug: "flush-ivory-bedroom-wardrobe",
    name: "Flush Ivory Bedroom Wardrobe",
    description:
      "Plain full-height ivory doors create a continuous cabinet wall beside the bed.",
    categorySlug: "wardrobes",
    finish: "Ivory",
    configuration: "Full-height bedroom cabinet run",
  },
  {
    slug: "ivory-bedroom-overhead-desk-cabinets",
    name: "Ivory Bedroom Cabinets with Fitted Desk",
    description:
      "Overhead ivory cabinets sit above a fitted desk and shallow display niche, combining storage and a compact workspace.",
    categorySlug: "wardrobes",
    finish: "Ivory with warm niche lighting",
    configuration: "Overhead cabinetry with a fitted desk",
  },
  {
    slug: "two-tone-wardrobe-with-walnut-surround",
    name: "Two-Tone Wardrobe with Walnut Surround",
    description:
      "Muted two-tone wardrobe fronts feature long dark handles and a warm walnut-look surround across the upper section.",
    categorySlug: "wardrobes",
    finish: "Muted neutrals with walnut-look trim",
    configuration: "Full-height wardrobe doors with long handles",
  },
  {
    slug: "walnut-bedroom-dressing-cabinet-niche",
    name: "Walnut Bedroom Dressing Cabinet Niche",
    description:
      "A warm walnut-look dressing alcove pairs a fitted surface with illuminated overhead storage beside the bed.",
    categorySlug: "wardrobes",
    finish: "Warm walnut-look with recessed lighting",
    configuration: "Bedroom dressing alcove with overhead storage",
  },
];

export const cabinetProjects: CatalogProject[] = concepts.map(
  (concept, index) => {
    const base = `/designs/cabinet-projects/cabinet-${index + 1}`;

    return {
      slug: concept.slug,
      name: concept.name,
      description: concept.description,
      categorySlug: concept.categorySlug,
      sample: true,
      image: {
        src: `${base}-front.webp`,
        alt: `Illustrative full front view of ${concept.name}`,
      },
      gallery: ["left angle", "right angle", "close angle"].map((angle) => ({
        src: `${base}-${angle.replace(" ", "-")}.webp`,
        alt: `Illustrative ${angle} of ${concept.name}`,
      })),
      video: `${base}.mp4`,
      specifications: {
        "Shown finish": concept.finish,
        Configuration: concept.configuration,
      },
    };
  },
);
