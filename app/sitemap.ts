import type { MetadataRoute } from "next";

// Public pages only. Signed-in and admin pages are marked noindex.
export default function sitemap(): MetadataRoute.Sitemap {
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const paths = ["/", "/how-it-works", "/responsible-play", "/terms", "/privacy"];
  return paths.map((p) => ({ url: `${site}${p}` }));
}
