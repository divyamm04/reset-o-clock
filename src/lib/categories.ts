export interface CategoryStyle {
  bg: string;
  ink: string;
}

const INK = "#0c1a1d";
const styles: Record<string, CategoryStyle> = {
  Word: { bg: "#ffc83d", ink: INK },
  "Connections/Grouping": { bg: "#f4a7c0", ink: INK },
  Geography: { bg: "#2bb698", ink: INK },
  "Math/Numbers": { bg: "#f58f4a", ink: INK },
  Logic: { bg: "#7fa8ff", ink: INK },
  Spatial: { bg: "#9fd8e8", ink: INK },
  "Crossword-style": { bg: "#e6cc8f", ink: INK },
  History: { bg: "#d8b384", ink: INK },
  "Trivia/Knowledge": { bg: "#ef6f5e", ink: INK },
  Music: { bg: "#ff86a8", ink: INK },
  "Movies/TV": { bg: "#e9574c", ink: INK },
  Sports: { bg: "#8ccf5f", ink: INK },
  "Visual/Image": { bg: "#c9b6f2", ink: INK },
  Science: { bg: "#b5d94c", ink: INK },
  Food: { bg: "#ffa45c", ink: INK },
};

const labels: Record<string, string> = {
  "Connections/Grouping": "Grouping",
  "Math/Numbers": "Numbers",
  "Crossword-style": "Crosswords",
  "Trivia/Knowledge": "Trivia",
  "Movies/TV": "Film and TV",
  "Visual/Image": "Visual",
  Other: "Everything else",
};

export const categoryLabel = (name: string) => labels[name] ?? name;

export const categoryStyle = (name: string): CategoryStyle =>
  styles[name] ?? { bg: "#cfd8d6", ink: INK };

export const categorySlug = (name: string) =>
  categoryLabel(name).toLowerCase().replace(/[^a-z0-9]+/g, "-");

export const fromCategorySlug = (slug: string, names: string[]) => names.find((n) => categorySlug(n) === slug);
