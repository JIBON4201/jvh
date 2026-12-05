import type { ToolDefinition, SearchOptions, SearchResponse } from "@/types/tool";
import type { ToolCategory } from "@/types/tool";

export interface ToolRepository {
  getAll(options?: SearchOptions): Promise<SearchResponse>;
  getBySlug(slug: string): Promise<ToolDefinition | null>;
  getById(id: string): Promise<ToolDefinition | null>;
  getByCategory(categoryId: string, options?: SearchOptions): Promise<SearchResponse>;
  getFeatured(limit?: number): Promise<ToolDefinition[]>;
  getPopular(limit?: number): Promise<ToolDefinition[]>;
  search(options: SearchOptions): Promise<SearchResponse>;
}

export interface CategoryRepository {
  getAll(): Promise<ToolCategory[]>;
  getBySlug(slug: string): Promise<ToolCategory | null>;
  getById(id: string): Promise<ToolCategory | null>;
  getByParent(parentCategoryId: string | null): Promise<ToolCategory[]>;
  getTools(categoryId: string, options?: SearchOptions): Promise<SearchResponse>;
}
