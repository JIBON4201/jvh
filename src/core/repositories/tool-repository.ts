import type { ToolDefinition, SearchOptions, SearchResponse } from "@/types/tool";
import type { ToolRepository } from "@/core/repositories/interfaces";
import { TOOL_REGISTRY, searchTools } from "@/core/registry/tools";

export class InMemoryToolRepository implements ToolRepository {
  async getAll(options: SearchOptions = {}): Promise<SearchResponse> {
    const result = searchTools({
      query: options.query,
      categoryId: options.categoryId,
      limit: options.limit,
      offset: options.offset,
    });
    return {
      results: result.results,
      total: result.total,
      hasMore: result.hasMore,
      query: options.query ?? "",
    };
  }

  async getBySlug(slug: string): Promise<ToolDefinition | null> {
    const tool = TOOL_REGISTRY.find((t) => t.slug === slug);
    return tool ? { ...tool } : null;
  }

  async getById(id: string): Promise<ToolDefinition | null> {
    const tool = TOOL_REGISTRY.find((t) => t.id === id);
    return tool ? { ...tool } : null;
  }

  async getByCategory(
    categoryId: string,
    options: SearchOptions = {}
  ): Promise<SearchResponse> {
    const result = searchTools({
      query: options.query,
      categoryId,
      limit: options.limit,
      offset: options.offset,
    });
    return {
      results: result.results,
      total: result.total,
      hasMore: result.hasMore,
      query: options.query ?? "",
    };
  }

  async getFeatured(limit?: number): Promise<ToolDefinition[]> {
    return TOOL_REGISTRY.filter(
      (t) => t.isFeatured && t.status === "published"
    ).slice(0, limit ?? 10);
  }

  async getPopular(limit?: number): Promise<ToolDefinition[]> {
    return TOOL_REGISTRY.filter(
      (t) => t.isPopular && t.status === "published"
    ).slice(0, limit ?? 10);
  }

  async search(options: SearchOptions): Promise<SearchResponse> {
    return this.getAll(options);
  }
}

export const toolRepository: ToolRepository = new InMemoryToolRepository();
