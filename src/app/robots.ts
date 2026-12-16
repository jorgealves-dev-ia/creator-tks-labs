import type { MetadataRoute } from "next";

/**
 * O `robots.txt` (16/12/2026). Antes dele, o endereço caía no login, e o
 * verificador do TikTok Shop dizia que não conseguia ler a página do site.
 * As páginas públicas ficam abertas; o estúdio e a API, fechados.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/inicio", "/sobre", "/termos", "/privacidade", "/seguranca"],
      disallow: ["/studio", "/api/", "/mapa"],
    },
    sitemap: "https://creatortkslabs.shop/sitemap.xml",
  };
}
