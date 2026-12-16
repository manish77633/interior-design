import { productRenderGallery } from "./product-render-gallery";
import type { CatalogProject } from "./api";

const concepts = [
  {
    slug: "cream-lift-up-bed-with-blue-headboard",
    name: "Cream Lift-Up Bed with Blue Headboard",
    description:
      "A cream platform bed with a blue cushioned headboard. The platform lifts to reveal storage underneath. The walkthrough also shows a darker bed variant.",
    finish: "Cream frame and blue headboard accent",
    views: [
      "Front view of the cream platform bed",
      "Angled view of the bed frame",
      "Open lift-up storage compartment",
      "Blue headboard detail",
    ],
  },
  {
    slug: "upholstered-bed-with-feature-wall",
    name: "Upholstered Bed with Feature Wall",
    description:
      "A pale upholstered base anchors a bedroom with bedside lighting and a decorative headboard wall.",
    finish: "Pale upholstery and cool neutral accents",
    views: [
      "Wide view of the bed and feature wall",
      "Angled view of the upholstered base",
      "Side view with the adjoining cabinetry",
      "Headboard wall and bedside lighting",
    ],
  },
  {
    slug: "wall-bed-with-curved-panel-backdrop",
    name: "Wall Bed with Curved Panel Backdrop",
    description:
      "A fold-down bed sits in front of a wall feature with a curved illuminated detail. The walkthrough shows the platform being lowered.",
    finish: "Light platform with wood-look wall accents",
    views: [
      "Fold-down platform in the room",
      "Wall finish and platform edge",
      "View of the lowered platform",
      "Side view of the bed and curved wall detail",
    ],
  },
  {
    slug: "low-platform-bed-with-wood-look-inset",
    name: "Low Platform Bed with Wood-Look Inset",
    description:
      "A low bed frame surrounds a wood-look platform, set against a blue-grey headboard wall with integrated lighting.",
    finish: "Wood-look platform and blue-grey wall accents",
    views: [
      "Wide view of the low platform",
      "Room view showing the bed and headboard wall",
      "Closer view of the platform inset",
      "Bed beneath the curved ceiling lighting",
    ],
  },
  {
    slug: "charcoal-bed-with-side-drawers",
    name: "Charcoal Bed with Side Drawers",
    description:
      "A charcoal upholstered bed pairs a cushioned headboard with pull-out drawers along the base for accessible storage.",
    finish: "Charcoal upholstery",
    views: [
      "Wide view of the bed with a drawer open",
      "Bed and drawer arrangement",
      "Side storage drawer and headboard",
      "Open drawer compartments",
    ],
  },
  {
    slug: "two-tone-platform-bed-with-lift-up-storage",
    name: "Two-Tone Platform Bed with Lift-Up Storage",
    description:
      "A dark platform base and light lift-up deck conceal a wide under-bed storage compartment.",
    finish: "Dark frame and light platform",
    views: [
      "Open storage and raised platform",
      "Angled view of the raised bed platform",
      "Closer view of the storage compartment",
      "Side view showing the platform against fitted cabinetry",
    ],
  },
];

export const bedDesigns: CatalogProject[] = concepts.map((concept, index) => {
  const base = `/designs/beds/bed-${index + 1}`;
  return {
    slug: concept.slug,
    name: concept.name,
    description: concept.description,
    categorySlug: "beds",
    sample: true,
    ...productRenderGallery(base, concept.name),
    video: `${base}.mp4`,
    specifications: { "Shown finish": concept.finish },
  };
});
