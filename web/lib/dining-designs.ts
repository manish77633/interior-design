import type { CatalogProject } from "./api";

const concepts = [
  {
    slug: "kitchen-peninsula-fold-down-dining-table",
    name: "Kitchen Peninsula Fold-Down Dining Table",
    description: "A light tabletop folds down beside the kitchen peninsula, creating a dining surface next to the counter.",
    finish: "Light tabletop and neutral kitchen cabinetry",
    configuration: "Fold-down surface beside a kitchen counter",
  },
  {
    slug: "mirror-front-fold-out-dining-table",
    name: "Mirror-Front Fold-Out Dining Table",
    description: "A fitted storage unit combines a mirrored front with a light fold-out dining surface. Open shelves are visible when the unit is deployed.",
    finish: "Mirror front and light tabletop",
    configuration: "Fold-out tabletop integrated with shelving",
  },
  {
    slug: "beige-wall-cabinet-dining-table",
    name: "Beige Wall Cabinet Dining Table",
    description: "A pale dining tabletop folds out from a fitted wall unit with alternating beige and cream panels.",
    finish: "Two-tone beige and cream",
    configuration: "Fold-out dining table integrated with wall cabinetry",
  },
  {
    slug: "white-fold-down-table-with-wood-display",
    name: "White Fold-Down Table with Wood Display",
    description: "A white fold-down dining surface sits below warm wood-tone display niches. The clip shows it opening into a dining area with chairs.",
    finish: "White tabletop with warm wood-tone display shelves",
    configuration: "Wall-integrated fold-down tabletop",
  },
];

export const diningDesigns: CatalogProject[] = concepts.map((concept, index) => {
  const base = `/designs/dining/dining-${index + 1}`;
  const image = {
    src: `${base}-front.webp`,
    alt: `Illustrative front view of ${concept.name}`,
  };
  const gallery = [
    { src: `${base}-top-detail.webp`, alt: `Illustrative tabletop detail of ${concept.name}` },
    { src: `${base}-mount-detail.webp`, alt: `Illustrative mounting detail of ${concept.name}` },
    { src: `${base}-cabinet-detail.webp`, alt: `Illustrative cabinet finish detail of ${concept.name}` },
  ];

  return {
    slug: concept.slug,
    name: concept.name,
    description: concept.description,
    categorySlug: "dining-tables",
    sample: true,
    image,
    gallery,
    video: `${base}.mp4`,
    specifications: {
      "Shown finish": concept.finish,
      Configuration: concept.configuration,
    },
  };
});
