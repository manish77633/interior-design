import type { CatalogProject } from "./api";

const concepts = [
  {
    slug: "dark-marble-and-walnut-media-wall",
    name: "Dark Marble and Walnut Media Wall",
    description:
      "A dark marble-look mounting panel sits between walnut-look fluting and an illuminated display tower, with a low console below.",
    finish: "Dark stone-look panel and warm woodgrain",
  },
  {
    slug: "backlit-grey-fluted-tv-wall",
    name: "Backlit Grey Fluted TV Wall",
    description:
      "Slim grey flutes frame a softly illuminated mounting panel above a floating console.",
    finish: "Grey fluting and a pale stone-look inset",
  },
  {
    slug: "walnut-fluted-tv-wall-with-floating-console",
    name: "Walnut Fluted TV Wall with Floating Console",
    description:
      "A broad walnut-look slatted wall wraps a pale mounting panel, with a floating console and integrated lighting.",
    finish: "Walnut-look fluting and a light wood-look panel",
  },
  {
    slug: "symmetrical-white-marble-tv-wall",
    name: "Symmetrical White Marble TV Wall",
    description:
      "A pale marble-look TV surround sits between two tall display columns, with integrated lighting outlining the composition.",
    finish: "White marble-look and grey display columns",
  },
  {
    slug: "warm-oak-tv-wall-with-lit-frame",
    name: "Warm Oak TV Wall with Lit Frame",
    description:
      "A warm oak-look built-in combines open side shelves, a lit television frame and a low floating console.",
    finish: "Warm oak-look woodgrain and a pale TV surround",
  },
  {
    slug: "rose-beige-tv-unit-with-display-column",
    name: "Rose Beige TV Unit with Display Column",
    description:
      "Soft beige and brown surfaces frame the television and low cabinetry. A tall display column anchors the right side.",
    finish: "Rose beige, cream and warm brown",
  },
  {
    slug: "grey-tv-wall-with-gold-lit-inset",
    name: "Grey TV Wall with Gold-Lit Inset",
    description:
      "A gold-toned light outline frames the television, with illuminated open niches on one side and a low console below.",
    finish: "Cool grey with warm accent lighting",
  },
  {
    slug: "marble-look-tv-wall-with-charcoal-console",
    name: "Marble-Look TV Wall with Charcoal Console",
    description:
      "A pale veined backdrop contrasts with a long charcoal console and a tall column of open display shelves.",
    finish: "Pale marble-look and matte charcoal",
  },
];

export const retiredTvUnitSlugs = new Set([
  "fluted-media-wall",
  "marble-look-tv-wall",
  "oak-slat-floating-tv-unit",
  "white-fluted-tv-unit",
]);

export const tvUnitDesigns: CatalogProject[] = concepts.map(
  (concept, index) => {
    const base = `/designs/tv-units/media-wall-${index + 1}`;
    return {
      slug: concept.slug,
      name: concept.name,
      description: concept.description,
      categorySlug: "tv-units",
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
      specifications: { "Shown finish": concept.finish },
    };
  },
);
