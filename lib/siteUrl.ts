/*  *//**
 * Resolves the active site URL cleanly across both local dev and live Vercel.
 * If deployed on Vercel and NEXT_PUBLIC_SITE_URL is unset or points to localhost,
 * automatically uses VERCEL_PROJECT_PRODUCTION_URL / VERCEL_URL.
 */
export function getSiteUrl(): string {
  const envUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  const vercelHost =
    process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim() ||
    process.env.VERCEL_URL?.trim();

  if (vercelHost && (!envUrl || envUrl.includes("localhost"))) {
    return `https://${vercelHost.replace(/^https?:\/\//, "")}`;
  }

  return envUrl || "https://gravitystudios.com";
}
