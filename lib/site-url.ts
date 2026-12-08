/**
 * The site's public origin, used for canonical / Open Graph URLs.
 * Set NEXT_PUBLIC_SITE_URL once the domain is known; on Vercel the
 * production URL is picked up automatically.
 */
export const siteUrl = new URL(
  process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000"),
);
