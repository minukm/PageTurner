import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "PageTurner",
    short_name: "PageTurner",
    description:
      "Find your next great read by mood, vibe, and curated picks.",
    start_url: "/",
    display: "standalone",
    background_color: "#f3f4f6",
    theme_color: "#303a4d",
    orientation: "portrait-primary",
    icons: [
      {
        src: "/icons/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
      {
        src: "/icons/icon-maskable.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "maskable",
      },
    ],
  };
}