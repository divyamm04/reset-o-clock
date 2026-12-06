import type { MetadataRoute } from "next";

/** Makes the site installable ("Add to Home Screen") with its own icon and no browser bar. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ResetOClock",
    short_name: "ResetOClock",
    description: "Your daily puzzle lineup, and what is left before each game resets.",
    start_url: "/lineup",
    scope: "/",
    display: "standalone",
    background_color: "#0c1a1d",
    theme_color: "#0c1a1d",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
