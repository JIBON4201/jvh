export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://aitoolhub.xyz";

export function siteUrl(path: string): string {
  return `${SITE_URL}${path}`;
}
