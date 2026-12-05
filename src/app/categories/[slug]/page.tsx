import { Metadata } from "next";
import { notFound } from "next/navigation";
import { categoryRepository } from "@/core/repositories/category-repository";
import { toolRepository } from "@/core/repositories/tool-repository";
import { getCategoryMetadata } from "@/core/metadata/tool-metadata";
import { ToolsGrid } from "@/components/directory/tools-grid";
import { EmptyState } from "@/components/shared/empty-state";
import { BreadcrumbListSchema } from "@/lib/seo/schema";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { siteUrl } from "@/core/lib/site";

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const resolvedParams = await params;
  const category = await categoryRepository.getBySlug(resolvedParams.slug);
  if (!category) {
    return { title: "Category Not Found" };
  }
  return getCategoryMetadata(category);
}

export default async function CategoryPage({
  params,
}: CategoryPageProps) {
  const resolvedParams = await params;
  const category = await categoryRepository.getBySlug(resolvedParams.slug);

  if (!category) {
    notFound();
  }

  const response = await toolRepository.getByCategory(category.id, {
    limit: 50,
  });

  const canonicalUrl = `/categories/${category.slug}`;
  const breadcrumbItems = [
    { name: "Home", url: siteUrl("/") },
    { name: "Categories", url: siteUrl("/categories") },
    { name: category.name, url: siteUrl(canonicalUrl) },
  ];

  return (
    <article className="flex-1 flex flex-col">
      {BreadcrumbListSchema(breadcrumbItems)}

      <header className="px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-8">
          <nav className="flex items-center gap-1 text-xs text-muted" aria-label="Breadcrumb">
            <Breadcrumbs items={[
              { label: "Home", href: siteUrl("/") },
              { label: "Categories", href: siteUrl("/categories") },
              { label: category.name, href: siteUrl(canonicalUrl) },
            ]} />
          </nav>
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {category.name}
          </h1>
          <p className="mt-2 text-lg text-muted leading-relaxed max-w-2xl">
            {category.description}
          </p>
        </div>
      </header>

      <div className="flex-1 px-4 sm:px-6 lg:px-8 pb-12">
        {response.results.length === 0 ? (
          <EmptyState
            title="No tools in this category"
            description="Check back later for new tools in this category."
          />
        ) : (
          <>
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-uppercase tracking-wider text-muted">
                {response.total} tool{response.total !== 1 ? "s" : ""}
              </h2>
            </div>
            <ToolsGrid tools={response.results} />
          </>
        )}
      </div>
    </article>
  );
}
