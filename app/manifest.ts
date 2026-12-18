import type { MetadataRoute } from "next";
import { site } from "@/lib/content";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "VandLabs — Studio & Intelligence",
    short_name: "VandLabs",
    description: site.description,
    start_url: "/",
    display: "standalone",
    background_color: "#060b18",
    theme_color: "#060b18",
    icons: [
      { src: "/icon.svg", type: "image/svg+xml", sizes: "any" },
      { src: "/brand/mark-512.png", type: "image/png", sizes: "512x512" },
      { src: "/brand/apple-touch-icon.png", type: "image/png", sizes: "180x180" },
    ],
  };
}
