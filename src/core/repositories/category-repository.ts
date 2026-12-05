import type { ToolCategory, SearchOptions, SearchResponse } from "@/types/tool";
import type { CategoryRepository } from "@/core/repositories/interfaces";
import {
  TOOL_CATEGORIES,
  getToolsByCategory,
} from "@/core/registry/tools";

export class InMemoryCategoryRepository implements CategoryRepository {
  async getAll(): Promise<ToolCategory[]> {
    return TOOL_CATEGORIES.filter((c) => c.status === "published");
  }

  async getBySlug(slug: string): Promise<ToolCategory | null> {
    const category = TOOL_CATEGORIES.find((c) => c.slug === slug);
    return category ? { ...category } : null;
  }

  async getById(id: string): Promise<ToolCategory | null> {
    const category = TOOL_CATEGORIES.find((c) => c.id === id);
    return category ? { ...category } : null;
  }

  async getByParent(
    parentCategoryId: string | null
  ): Promise<ToolCategory[]> {
    return TOOL_CATEGORIES.filter(
      (c) => c.parentCategoryId === parentCategoryId && c.status === "published"
    );
  }

  async getTools(
    categoryId: string,
    options?: SearchOptions
  ): Promise<SearchResponse> {
    const tools = getToolsByCategory(categoryId);
    const limit = options?.limit ?? 50;
    const offset = options?.offset ?? 0;
    const paginated = tools.slice(offset, offset + limit);
    return {
      results: paginated,
      total: tools.length,
      hasMore: offset + limit < tools.length,
      query: options?.query ?? "",
    };
  }
}

export const categoryRepository: CategoryRepository =
  new InMemoryCategoryRepository();
