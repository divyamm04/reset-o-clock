import { ogImage, OG_SIZE } from "@/lib/og";
import { categoryLabel, categoryStyle } from "@/lib/categories";
import { browseGames, getBrowseGame } from "@/lib/games";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "Game name on its category colour";
export const dynamicParams = false;
export const generateStaticParams = () => browseGames.map(({ slug }) => ({ slug }));

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const g = getBrowseGame((await params).slug);
  const category = g.categories[0] ?? "Other";
  return ogImage({ title: g.name, line: g.description, tag: categoryLabel(category), bg: categoryStyle(category).bg });
}
