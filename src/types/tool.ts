export type ToolStatus = "published" | "draft" | "archived";

export interface ToolIcon {
  type: "lucide" | "svg" | "text";
  name?: string;
  label?: string;
  color?: string;
}

export interface ToolSEO {
  title: string;
  description: string;
  keywords?: string[];
  canonicalUrl?: string;
}

export interface ToolDefinition {
  id: string;
  name: string;
  slug: string;
  description: string;
  categoryId: string;
  icon: ToolIcon;
  moduleKey: string;
  status: ToolStatus;
  isFeatured: boolean;
  isPopular: boolean;
  sortOrder: number;
  seo: ToolSEO;
  keywords: string[];
  createdAt: string;
  updatedAt: string;
}

export interface ToolModule {
  default: React.ComponentType<{ tool: ToolDefinition }>;
  metadata?: ToolSEO;
  structuredData?: Record<string, unknown>;
}

export interface ToolCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon?: ToolIcon;
  parentCategoryId?: string | null;
  seoTitle?: string;
  seoDescription?: string;
  status: ToolStatus;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface SearchResult {
  tool: ToolDefinition;
  score: number;
  matchedFields: string[];
}

export interface SearchOptions {
  query?: string;
  categoryId?: string;
  status?: ToolStatus;
  sortBy?: "name" | "sortOrder" | "createdAt";
  sortDirection?: "asc" | "desc";
  limit?: number;
  offset?: number;
}

export interface SearchResponse {
  results: ToolDefinition[];
  total: number;
  hasMore: boolean;
  query: string;
}
