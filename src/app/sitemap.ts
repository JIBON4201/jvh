import { MetadataRoute } from "next";
import { toolRepository } from "@/core/repositories/tool-repository";
import { categoryRepository } from "@/core/repositories/category-repository";
import { siteUrl } from "@/core/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const tools = await toolRepository.getAll({ limit: 5000 });
  const categories = await categoryRepository.getAll();
  const baseUrl = siteUrl("");

  const toolEntries = tools.results
    .filter((tool) => tool.status === "published")
    .map((tool) => ({
      url: siteUrl(`/tools/${tool.slug}`),
      lastModified: tool.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    }));

  const categoryEntries = categories
    .filter((category) => category.status === "published")
    .map((category) => ({
      url: siteUrl(`/categories/${category.slug}`),
      lastModified: category.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    }));

  return [
    {
      url: baseUrl,
      lastModified: new Date().toISOString(),
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: siteUrl("/tools"),
      lastModified: new Date().toISOString(),
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: siteUrl("/categories"),
      lastModified: new Date().toISOString(),
      changeFrequency: "weekly",
      priority: 0.7,
    },
    ...toolEntries,
    ...categoryEntries,
  ];
}
