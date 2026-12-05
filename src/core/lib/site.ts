export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export function siteUrl(path: string): string {
  return `${SITE_URL}${path}`;
}
