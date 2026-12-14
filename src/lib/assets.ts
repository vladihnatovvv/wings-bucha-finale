export function siteAsset(path: string) {
  return `${import.meta.env.BASE_URL}${path.replace(/^\/+/, "")}`;
}

export const SITE_URL = "https://wingsbucha.com/";

// Link previews (Open Graph, Twitter) need a full address, not a path like "/uploads/...".
export function absoluteUrl(path: string) {
  return new URL(path, SITE_URL).href;
}
