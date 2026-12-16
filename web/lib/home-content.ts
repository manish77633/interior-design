import { content, type InteriorImage } from "./content";

export type Project = {
  slug: string;
  name: string;
  description: string;
  categorySlug: string;
  image: InteriorImage;
  gallery?: InteriorImage[];
  video?: string;
  sample?: boolean;
  startingPrice?: number | null;
  featured?: boolean;
};

const image = (file: string, alt: string): InteriorImage => ({
  src: `/designs/${file}.webp`,
  alt,
});

export const photos = {
  living: image(
    "living-room",
    "Living room with a warm oak panel wall and cream seating",
  ),
  wall: image("wall-panel", "Rounded vertical oak-grain PVC feature wall"),
  ceiling: image("ceiling", "PVC ceiling with layered cove lighting"),
  kitchen: image(
    "kitchen",
    "Modular olive and oak kitchen with a stone-look backsplash",
  ),
  wardrobe: image("wardrobe", "Oak-grain sliding wardrobe with open shelving"),
  study: image("study-table", "Fitted oak study desk with drawers and wall shelves"),
  bed: image("bed", "Platform storage bed and an oak-grain headboard"),
  table: image(
    "furniture",
    "Oval dining table with upholstered chairs and pendant light",
  ),
  finishes: image(
    "finishes",
    "Four PVC finish samples in oak, walnut, greige and olive",
  ),
  visit: image("site-visit", "Residential exterior design concept at dusk"),
};

export const tvUnitPhotos = [
  image(
    "tv-unit-1",
    "Curved stone-look TV panel with illuminated display shelves",
  ),
  image("tv-unit-2", "Marble-look TV wall framed by dark fluted panels"),
  image(
    "tv-unit-3",
    "Backlit beige TV panel with oak slats and a floating console",
  ),
  image("tv-unit-4", "White fluted TV wall with sconces and floating drawers"),
];

export const homepageWallPanel = image(
  "wall-panel-3",
  "Warm oak fluted wall with staggered vertical lights behind a sofa",
);

export const additionalWallPanelDesigns: Project[] = [
  {
    slug: "oak-panel-with-linear-lighting",
    name: "Oak panel with linear lighting",
    description: "Warm oak fluting with staggered vertical lights for a living-room feature wall.",
    image: homepageWallPanel,
  },
  {
    slug: "wave-cut-fluted-wall",
    name: "Wave-cut fluted wall",
    description: "Wood-look wall fluting meets a sweeping curved edge behind a dining nook.",
    image: image("wall-panel-1", "Wave-shaped edge above woodgrain fluting and dining tables"),
  },
  {
    slug: "backlit-fluted-arches",
    name: "Backlit fluted arches",
    description: "Oak-look fluted arches with warm edge lighting behind booth seating.",
    image: image("wall-panel-2", "Three backlit woodgrain arches behind booth seating"),
  },
  {
    slug: "ivory-fluting-with-linear-lights",
    name: "Ivory fluting with linear lights",
    description: "Pale fluting and vertical light strips behind a white sofa.",
    image: image("wall-panel-4", "Vertical lights in light fluting behind a white sofa"),
  },
  {
    slug: "backlit-marble-look-inlay",
    name: "Backlit marble-look inlay",
    description: "A central marble-look panel with matching side inlays and soft backlighting.",
    image: image("wall-panel-5", "Grey fluting with three illuminated marble-look inlays"),
  },
  {
    slug: "stone-look-panel-with-grey-fluting",
    name: "Stone-look panel with grey fluting",
    description: "A full-height grey stone-look inlay framed by dark fluted panels.",
    image: image("wall-panel-6", "Grey stone-look wall inset framed by vertical dark fluting"),
  },
].map((project) => ({ ...project, categorySlug: "wall-panels", sample: true }));

const categoryImages = [
  photos.wall,
  photos.ceiling,
  photos.wardrobe,
  photos.kitchen,
  photos.bed,
  photos.table,
  tvUnitPhotos[0],
  photos.study,
  photos.living,
  photos.kitchen,
];
const projectNames = [
  "Natural oak feature wall",
  "Layered cove ceiling",
  "Sliding oak wardrobe",
  "Olive and oak modular kitchen",
  "Walnut storage bed",
  "Oval dining table",
  "Fluted media wall",
  "Fitted study space",
  "Living room table",
  "Matte kitchen storage",
];

export const initialProjects: Project[] = content.navigation.services.map(
  (service, index) => ({
    slug: projectNames[index].toLowerCase().replaceAll(" ", "-"),
    name: projectNames[index],
    description: service.description,
    categorySlug: service.id,
    image: categoryImages[index],
    ...(service.id === "tv-units" && { gallery: tvUnitPhotos.slice(1) }),
    sample: true,
    featured: index < 6,
  }),
);

export const additionalTvUnitDesigns: Project[] = [
  {
    slug: "marble-look-tv-wall",
    name: "Marble-look TV wall",
    description:
      "A backlit marble-look panel framed by dark fluting and a floating console.",
    categorySlug: "tv-units",
    image: tvUnitPhotos[1],
    sample: true,
  },
  {
    slug: "oak-slat-floating-tv-unit",
    name: "Oak slat floating TV unit",
    description:
      "Oak-look slats frame a softly lit beige TV panel and floating drawers.",
    categorySlug: "tv-units",
    image: tvUnitPhotos[2],
    sample: true,
  },
  {
    slug: "white-fluted-tv-unit",
    name: "White fluted TV unit",
    description:
      "A white fluted media wall with matching floating storage and paired sconces.",
    categorySlug: "tv-units",
    image: tvUnitPhotos[3],
    sample: true,
  },
];

export const homeContent = {
  heroes: [
    {
      title: "A better finish for every room.",
      description: "Custom PVC walls, ceilings and furniture.",
      image: photos.living,
    },
    {
      title: "Kitchens made for everyday life.",
      description:
        "Choose cabinetry, finishes and storage around your routine.",
      image: photos.kitchen,
    },
    {
      title: "Make more room for storage.",
      description: "Wardrobes and cabinets sized for your space.",
      image: photos.wardrobe,
    },
  ],
  categories: content.navigation.services.map((service, index) => ({
    ...service,
    image: categoryImages[index],
  })),
  features: [
    {
      title: "Plan a wall & ceiling upgrade",
      caption: "Explore panels and lighting layouts.",
      image: photos.ceiling,
      href: "/designs?category=ceilings",
    },
    {
      title: "Make space for better storage",
      caption: "Browse wardrobe and cabinet concepts.",
      image: photos.wardrobe,
      href: "/designs?category=wardrobes",
    },
  ],
  rooms: [
    { name: "Living Room", image: photos.living, category: "wall-panels" },
    { name: "Bedroom", image: photos.bed, category: "beds" },
    { name: "Dining Room", image: photos.table, category: "dining-tables" },
    { name: "Kitchen", image: photos.kitchen, category: "modular-kitchens" },
    { name: "Dressing Area", image: photos.wardrobe, category: "wardrobes" },
    { name: "Ceiling & Lighting", image: photos.ceiling, category: "ceilings" },
    { name: "TV Unit", image: tvUnitPhotos[0], category: "tv-units" },
    { name: "Feature Wall", image: homepageWallPanel, category: "wall-panels" },
  ],
  promotions: [
    {
      title: "Storage beds",
      caption: "Make the most of your floor space.",
      image: photos.bed,
      href: "/designs?category=beds",
    },
    {
      title: "Dining tables",
      caption: "Sized around the way you gather.",
      image: photos.table,
      href: "/designs?category=dining-tables",
    },
    {
      title: "Feature walls",
      caption: "Explore texture and woodgrain.",
      image: photos.wall,
      href: "/designs?category=wall-panels",
    },
  ],
  values: [
    { title: "Team", image: photos.living },
    { title: "Workmanship", image: photos.wall },
    { title: "Design", image: photos.kitchen },
    { title: "Durability", image: photos.finishes },
  ],
  strengths: [
    "Site measurements",
    "Made to measure",
    "Finish selection",
    "Storage planning",
    "Installation",
    "Quote before work",
  ],
  faqs: [
    [
      "What is PVC interior work?",
      "PVC profiles, panels and boards can be specified for wall cladding, false ceilings and selected furniture.",
    ],
    [
      "Is PVC suitable for damp areas or termite-prone homes?",
      "Suitability depends on the product, joints, backing and installation. Request the material specification for your site.",
    ],
    [
      "How do I check fire performance?",
      "Ask for the specific product's applicable test report and discuss local requirements with your installer.",
    ],
    [
      "What affects the price?",
      "Dimensions, finish, substrate, fittings and installation access affect the estimate.",
    ],
    [
      "How long will the work take?",
      "The schedule depends on measurements, fabrication, site access and the scope agreed in the quote.",
    ],
    [
      "Is there a warranty?",
      "Ask for the written terms for the products and installation included in your quote.",
    ],
    [
      "How do I clean the surfaces?",
      "Follow the manufacturer’s care instructions for the finish and use compatible cleaning products.",
    ],
    [
      "Can I customise the layout?",
      "Share your room dimensions, storage needs and preferred finish to discuss the options.",
    ],
    [
      "How are measurements taken?",
      "An installer checks wall lengths, opening sizes and services before confirming the layout.",
    ],
    [
      "When is payment due?",
      "Discuss the payment schedule and scope before confirming the order.",
    ],
  ].map(([question, answer]) => ({ question, answer })),
};
