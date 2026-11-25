/** Set NEXT_PUBLIC_SITE_URL in production so share images and the sitemap use the real domain. */
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
