import { MetadataRoute } from "next";
import { listPublishedImoveis } from "@/lib/properties-service";
import { listImovelLocalCidadeSlugs } from "@/lib/seo/imoveis-local-cidades";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://buscaimoveis013.com.br";

  const imoveis = await listPublishedImoveis(2000);

  const localCidadePages: MetadataRoute.Sitemap = listImovelLocalCidadeSlugs().map((slug) => ({
    url: `${baseUrl}/imoveis/${slug}`,
    lastModified: new Date(),
    changeFrequency: "hourly" as const,
    priority: 0.85,
  }));

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${baseUrl}/imoveis`,
      lastModified: new Date(),
      changeFrequency: "hourly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/anunciar`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.7,
    },
  ];

  const imovelPages: MetadataRoute.Sitemap = imoveis.map((imovel) => ({
    url: `${baseUrl}/imoveis/${imovel.id}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  return [...staticPages, ...localCidadePages, ...imovelPages];
}
