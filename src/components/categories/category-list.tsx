import Link from "next/link";
import type { ToolCategory } from "@/types/tool";

export function CategoryCard({ category }: { category: ToolCategory }) {
  return (
    <article className="rounded-xl border border-solid border-border bg-background p-5 hover:shadow-sm transition-shadow">
      <div className="flex items-center gap-3 mb-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/10 text-accent text-sm font-bold">
          {category.icon?.label ?? category.name.charAt(0)}
        </span>
        <h3 className="text-sm font-semibold text-foreground">{category.name}</h3>
      </div>
      <p className="text-sm text-muted line-clamp-2 mb-4">
        {category.description}
      </p>
      <Link
        href={`/categories/${category.slug}`}
        className="text-xs font-medium text-accent hover:underline"
      >
        Browse {category.name}
      </Link>
    </article>
  );
}

export function CategoryList({ categories }: { categories: ToolCategory[] }) {
  if (categories.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted">No categories found.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {categories.map((category) => (
        <CategoryCard key={category.slug} category={category} />
      ))}
    </div>
  );
}
