/** Set NEXT_PUBLIC_SITE_URL in production once there is a custom domain. On Vercel the project URL is used until then. */
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || (vercel ? `https://${vercel}` : "http://localhost:3000");
