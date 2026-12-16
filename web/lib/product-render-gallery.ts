export function productRenderGallery(base: string, name: string) {
  return {
    image: {
      src: `${base}-front.webp`,
      alt: `Illustrative full view of ${name}`,
    },
    gallery: ["surface", "construction", "finish"].map((detail) => ({
      src: `${base}-${detail}.webp`,
      alt: `Illustrative ${detail} detail of ${name}`,
    })),
  };
}
