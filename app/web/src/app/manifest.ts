import type { MetadataRoute } from "next";
import { SITE_NAME, siteConfig } from "@/lib/seo";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE_NAME,
    short_name: SITE_NAME,
    description: siteConfig.description,
    start_url: "/",
    display: "standalone",
    background_color: "#f6f4ef",
    theme_color: "#4f7a66",
    icons: [
      {
        src: siteConfig.icon,
        sizes: "192x192",
        type: "image/jpeg",
      },
      {
        src: siteConfig.icon,
        sizes: "512x512",
        type: "image/jpeg",
      },
    ],
  };
}
