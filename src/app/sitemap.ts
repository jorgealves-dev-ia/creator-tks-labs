import type { MetadataRoute } from "next";

/** As páginas públicas, para quem verifica o site (16/12/2026). */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://creatortkslabs.shop";
  return ["", "/sobre", "/termos", "/privacidade", "/seguranca"].map((path) => ({
    url: `${base}${path}`,
  }));
}
