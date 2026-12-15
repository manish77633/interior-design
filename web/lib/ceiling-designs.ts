import type { CatalogProject } from "./api";

const ceilingConcepts = [
  {
    slug: "woodgrain-slat-soffit",
    name: "Woodgrain Slat Soffit",
    description:
      "Closely spaced wood-look slats run across the covered exterior ceiling and continue down the adjoining wall.",
    layout: "Continuous slatted ceiling and wall return",
    lighting: "Daylit covered exterior",
    finish: "Warm woodgrain",
    views: [
      "Wide soffit view",
      "Wall and soffit from the walkway",
      "Slats above the exterior wall",
      "Slatted ceiling-to-wall detail",
    ],
  },
  {
    slug: "layered-white-cove-ceiling",
    name: "Layered White Cove Ceiling",
    description:
      "A clean white tray ceiling pairs recessed perimeter lighting with a central panel and round downlights.",
    layout: "Rectangular tray with a raised central panel",
    lighting: "Cool-white cove lighting and round downlights",
    finish: "White",
    views: [
      "Wide ceiling and window view",
      "Cove-lit ceiling corner",
      "Tray edge above doorway",
      "Wide view from the opposite side",
    ],
  },
  {
    slug: "nested-contrast-cove-ceiling",
    name: "Nested Contrast Cove Ceiling",
    description:
      "Nested rectangular frames, dark borders and warm lighting form a ceiling around a central fan.",
    layout: "Nested rectangular frames around a ceiling fan",
    lighting: "Warm cove lighting and square downlights",
    finish: "Dark border with a light slatted inset",
    views: [
      "Wide view of nested ceiling frames",
      "Central fan and illuminated frames",
      "Close view of the outer light line",
      "Angled view of the illuminated inset",
    ],
  },
  {
    slug: "white-inset-wood-border-ceiling",
    name: "White Inset with Wood Border",
    description:
      "A white linear inset sits inside a wood-look frame, outlined by warm light and fitted with round downlights.",
    layout: "White linear inset with a wood-look perimeter",
    lighting: "Warm edge lighting and round downlights",
    finish: "White and warm woodgrain",
    views: [
      "Wide angled view of the inset",
      "Lengthwise ceiling view",
      "Wood border and downlight detail",
      "View towards the far corner",
    ],
  },
  {
    slug: "wood-slat-ceiling-wall-wrap",
    name: "Wood Slat Ceiling and Wall Wrap",
    description:
      "Wood-look slats turn from the ceiling onto the wall. Linear light strips follow the corner and end at staggered heights.",
    layout: "Slatted ceiling with a matching wall return",
    lighting: "Staggered linear strips",
    finish: "Warm woodgrain",
    views: ["Wood-look slats and linear lighting across the ceiling and wall"],
  },
  {
    slug: "walnut-and-white-layered-tray",
    name: "Walnut and White Layered Tray",
    description:
      "A walnut-look border frames a white tray, with a rounded fluted centre and warm light defining each layer.",
    layout: "Rectangular tray with a rounded fluted centre frame",
    lighting: "Warm cove strips and square downlights",
    finish: "Walnut-look, white and textured central inset",
    views: ["Layered white and walnut-look ceiling with warm edge lighting"],
  },
];

export const ceilingDesigns: CatalogProject[] = ceilingConcepts.map(
  (concept, index) => {
    const asset = `/designs/ceilings/ceiling-${index + 1}`;
    const [image, ...gallery] = concept.views.map((alt, frame) => ({
      src: `${asset}-${frame + 1}.webp`,
      alt,
    }));

    return {
      slug: concept.slug,
      name: concept.name,
      description: concept.description,
      categorySlug: "ceilings",
      sample: true,
      image,
      gallery,
      ...(gallery.length > 0 && { video: `${asset}.mp4` }),
      specifications: {
        "Ceiling layout": concept.layout,
        Lighting: concept.lighting,
        "Shown finish": concept.finish,
      },
    };
  },
);
