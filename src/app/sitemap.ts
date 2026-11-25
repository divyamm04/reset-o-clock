import type { MetadataRoute } from "next";
import { categorySlug } from "@/lib/categories";
import { browseGames, categoryCounts } from "@/lib/games";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "/",
    "/browse",
    "/privacy",
    ...categoryCounts.map((c) => `/category/${categorySlug(c.name)}`),
    ...browseGames.flatMap((g) => [`/games/${g.slug}`, `/games/${g.slug}/similar`]),
  ].map((path) => ({ url: SITE_URL + path }));
}
