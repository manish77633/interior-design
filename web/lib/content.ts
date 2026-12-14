export type InteriorImage = {
  src: string;
  alt: string;
};

export type DesignPreview = {
  name: string;
  category: string;
  image: InteriorImage;
};

export const content = {
  brand: "Forma PVC Studio",
  navigation: {
    quote: "Get Free Quote",
    work: "Our Work",
    whatsapp: "WhatsApp",
    search: "Search PVC services",
    services: [
      { id: "wall-panels", name: "Wall Panels", description: "Fluted, smooth and woodgrain finishes for feature walls." },
      { id: "ceilings", name: "PVC Ceilings", description: "Ceiling panels and layouts that can accommodate lighting." },
      { id: "wardrobes", name: "Wardrobes", description: "Made-to-measure storage with shelving, drawers and shutters." },
      { id: "modular-kitchens", name: "Modular Kitchens", description: "Cabinet and storage layouts planned around your kitchen." },
      { id: "beds", name: "Beds", description: "Custom bed finishes, headboards and storage options." },
      { id: "dining-tables", name: "Dining Tables", description: "Dining furniture sized for your room and seating needs." },
      { id: "tv-units", name: "TV Units", description: "Media panels and storage planned around your screen and wiring." },
      { id: "study-tables", name: "Study Tables", description: "Desks and storage tailored to your work or study area." },
      { id: "coffee-tables", name: "Coffee Tables", description: "Occasional tables sized for your seating arrangement." },
      { id: "cabinets", name: "Cabinets", description: "Custom storage for living, dining and utility spaces." },
    ],
  },
  footer: {
    title: "PVC interiors and custom furniture",
    description: "Plan a single PVC upgrade or a combination of wall panels, ceilings, storage and furniture for your home. Share the room, approximate dimensions and the finish you have in mind when requesting an estimate.",
    materials: [
      { name: "PVC panels", description: "Decorative panels for feature walls and ceilings, available in smooth, textured and woodgrain styles." },
      { name: "uPVC", description: "An unplasticised form of PVC. Suitability depends on the profile and the intended application." },
      { name: "WPC", description: "A wood-plastic composite available in profiles and boards for different interior applications." },
      { name: "PVC foam board", description: "A sheet material used in selected cabinet, panel and furniture designs. Thickness and support are chosen for the application." },
    ],
  },
  styleguide: {
    title: "Design system",
    intro: "Components for browsing PVC designs and requesting an estimate.",
    banner: {
      title: "A better finish for every room.",
      description: "PVC wall panels, false ceilings, kitchens and made-to-measure furniture.",
      image: {
        src: "/designs/living-room.webp",
        alt: "Living room concept with oak-grain PVC wall panels and a recessed ceiling",
      },
    },
    designs: [
      {
        name: "Natural oak feature wall",
        category: "Wall Panels",
        image: {
          src: "/designs/wall-panel.webp",
          alt: "Curved oak-grain PVC wall panel concept",
        },
      },
      {
        name: "Olive and oak modular kitchen",
        category: "Modular Kitchen",
        image: {
          src: "/designs/kitchen.webp",
          alt: "Kitchen concept with matte olive cabinetry and oak tall units",
        },
      },
    ] satisfies DesignPreview[],
    faq: [
      {
        question: "Can I request work for just one room?",
        answer: "Yes. In your enquiry, tell us which room you want to update and the type of work you’re looking for.",
      },
      {
        question: "What should I include in an enquiry?",
        answer: "Share your locality, the type of PVC work, and any approximate dimensions you already have.",
      },
    ],
  },
};
