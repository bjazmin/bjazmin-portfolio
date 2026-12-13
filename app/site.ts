// The site's public address, used for canonical links, the sitemap and social preview cards.
// Set NEXT_PUBLIC_SITE_URL in Vercel once there is a custom domain. Until then, Vercel's own
// production address is used, and local builds fall back to the test server's address.
const vercelUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const siteUrl = new URL(
  process.env.NEXT_PUBLIC_SITE_URL || (vercelUrl ? `https://${vercelUrl}` : "http://localhost:4173"),
);

// Built by app/og.png/route.tsx. Every page lists it, because a page's openGraph replaces the layout's.
export const openGraphImage = {
  url: "/og.png",
  width: 1200,
  height: 630,
  alt: "Jazmin Buenaventura, backend-focused full stack engineer: 3,500 invoices, A$27M revenue, 500+ customers",
};
