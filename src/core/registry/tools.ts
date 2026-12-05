import type { ToolDefinition, ToolCategory } from "@/types/tool";

export const TOOL_CATEGORIES: ToolCategory[] = [
  {
    id: "image-tools",
    name: "Image Tools",
    slug: "image-tools",
    description: "Resize, compress, convert, and optimize images directly in your browser.",
    icon: { type: "text", label: "I", color: "#2563eb" },
    parentCategoryId: null,
    seoTitle: "Image Tools – Free Online Image Utilities",
    seoDescription: "Resize, compress, convert, and optimize images online for free. All processing happens locally in your browser.",
    status: "published",
    sortOrder: 1,
    createdAt: "2026-12-05T00:00:00Z",
    updatedAt: "2026-12-05T00:00:00Z",
  },
];

export const TOOL_REGISTRY: ToolDefinition[] = [
  {
    id: "image-resizer",
    name: "Image Resizer",
    slug: "image-resizer",
    description:
      "Resize, compress and convert images online for free. Adjust image dimensions, control quality and download optimized images directly from your browser.",
    categoryId: "image-tools",
    icon: { type: "text", label: "IR", color: "#2563eb" },
    moduleKey: "image-resizer",
    status: "published",
    isFeatured: true,
    isPopular: true,
    sortOrder: 1,
    seo: {
      title: "Image Resizer Online – Resize Images Free",
      description:
        "Resize images online for free. Change image dimensions, maintain aspect ratio, convert JPG, PNG and WebP, and optimize image quality directly in your browser.",
      keywords: ["image resizer", "resize image", "image compressor", "image converter", "JPG", "PNG", "WebP"],
      canonicalUrl: "/tools/image-resizer",
    },
    keywords: ["image resizer", "resize image", "image compressor", "image converter", "JPG", "PNG", "WebP"],
    createdAt: "2026-12-05T00:00:00Z",
    updatedAt: "2026-12-05T00:00:00Z",
  },
];

export function getToolBySlug(slug: string): ToolDefinition | undefined {
  return TOOL_REGISTRY.find((t) => t.slug === slug && t.status === "published");
}

export function getToolById(id: string): ToolDefinition | undefined {
  return TOOL_REGISTRY.find((t) => t.id === id && t.status === "published");
}

export function getToolsByCategory(
  categoryId: string
): ToolDefinition[] {
  return TOOL_REGISTRY.filter(
    (t) => t.categoryId === categoryId && t.status === "published"
  );
}

export function getFeaturedTools(limit?: number): ToolDefinition[] {
  const featured = TOOL_REGISTRY.filter(
    (t) => t.isFeatured && t.status === "published"
  );
  return limit ? featured.slice(0, limit) : featured;
}

export function getPopularTools(limit?: number): ToolDefinition[] {
  const popular = TOOL_REGISTRY.filter(
    (t) => t.isPopular && t.status === "published"
  );
  return limit ? popular.slice(0, limit) : popular;
}

export function getAllPublishedTools(): ToolDefinition[] {
  return TOOL_REGISTRY.filter((t) => t.status === "published");
}

export function getCategoryBySlug(slug: string): ToolCategory | undefined {
  return TOOL_CATEGORIES.find((c) => c.slug === slug && c.status === "published");
}

export function getAllPublishedCategories(): ToolCategory[] {
  return TOOL_CATEGORIES.filter((c) => c.status === "published");
}

export function searchTools(options: {
  query?: string;
  categoryId?: string;
  limit?: number;
  offset?: number;
}): { results: ToolDefinition[]; total: number; hasMore: boolean } {
  let results = TOOL_REGISTRY.filter((t) => t.status === "published");

  if (options.query) {
    const q = options.query.toLowerCase();
    results = results.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.keywords.some((k) => k.toLowerCase().includes(q))
    );
  }

  if (options.categoryId) {
    results = results.filter((t) => t.categoryId === options.categoryId);
  }

  results.sort((a, b) => a.sortOrder - b.sortOrder);

  const total = results.length;
  const offset = options.offset ?? 0;
  const limit = options.limit ?? 50;
  const paginated = results.slice(offset, offset + limit);

  return {
    results: paginated,
    total,
    hasMore: offset + limit < total,
  };
}
