import type { CatalogProject } from "./api";

const concepts = [
  {
    slug: "fluted-corner-study-desk",
    name: "Fluted Corner Study Desk",
    description:
      "A light corner worktop pairs with warm fluted panelling and two lit wall shelves. Cable openings are visible beneath the desktop.",
    finish: "Light worktop and warm wood-look fluting",
    configuration: "Corner desk with open wall shelves",
  },
  {
    slug: "ivory-window-study-and-dressing-desk",
    name: "Ivory Window Study and Dressing Desk",
    description:
      "A fitted desk runs beneath a curtained window between illuminated shelving and built-in drawers, with a dressing area at one end.",
    finish: "Ivory with warm shelf lighting",
    configuration: "Window desk, side drawers and dressing area",
  },
  {
    slug: "wood-study-desk-with-lift-up-workstation",
    name: "Wood Study Desk with Lift-Up Workstation",
    description:
      "A freestanding wood-look study table has an angular base and a lift-up compartment that opens to reveal a monitor workspace.",
    finish: "Warm woodgrain",
    configuration: "Freestanding desk with concealed monitor compartment",
  },
  {
    slug: "white-study-vanity-desk-with-drawers",
    name: "White Study and Vanity Desk with Drawers",
    description:
      "A white desk combines a clear work surface, a drawer stack and a flip-up mirror above a compartmentalised interior.",
    finish: "White with subtle round handles",
    configuration: "Side drawer stack and flip-up vanity compartment",
  },
  {
    slug: "rounded-greige-study-with-lit-cubbies",
    name: "Rounded Greige Study Desk with Lit Cubbies",
    description:
      "A light desktop with a rounded corner sits under closed cabinets and staggered illuminated cubbies.",
    finish: "Light desktop and greige cabinetry",
    configuration: "Fitted desk with overhead storage",
  },
  {
    slug: "blue-and-white-bedroom-study-desk",
    name: "Blue and White Bedroom Study Desk",
    description:
      "A fitted white workstation sits beside the bed, paired with muted blue backing and matching overhead shelves and cabinets.",
    finish: "White and muted blue",
    configuration: "Bedroom study desk with overhead cabinets and shelves",
  },
];

export const studyTableDesigns: CatalogProject[] = concepts.map(
  (concept, index) => {
    const base = `/designs/study-tables/study-${index + 1}`;

    return {
      slug: concept.slug,
      name: concept.name,
      description: concept.description,
      categorySlug: "study-tables",
      sample: true,
      image: {
        src: `${base}-front.webp`,
        alt: `Illustrative front view of ${concept.name}`,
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
