import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Bourbon Discovery",
    short_name: "Bourbon",
    description: "Private bourbon and rye discovery for shopping, tasting, and producer relationships.",
    start_url: "/store-mode",
    scope: "/",
    display: "standalone",
    background_color: "#FAF7F1",
    theme_color: "#FAF7F1",
    orientation: "portrait",
    categories: ["food", "lifestyle", "productivity"],
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
