export function siteUrl() {
  if (!process.env.SITE_URL) return undefined;
  try {
    const url = new URL(process.env.SITE_URL);
    return ["http:", "https:"].includes(url.protocol) ? url : undefined;
  } catch {
    return undefined;
  }
}

export function siteIndexable() {
  return process.env.SITE_INDEXABLE !== "false";
}
