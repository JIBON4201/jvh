import Link from "next/link";
import { Metadata } from "next";
import { getHomepageMetadata } from "@/core/metadata/tool-metadata";
import { GlobalSearch } from "@/components/search/global-search";
import { ToolCard } from "@/components/directory/tool-card";
import { CategoryList } from "@/components/categories/category-list";
import { toolRepository } from "@/core/repositories/tool-repository";
import { categoryRepository } from "@/core/repositories/category-repository";
import { WebsiteSchema, OrganizationSchema } from "@/lib/seo/schema";

export const metadata: Metadata = getHomepageMetadata();

export default async function HomePage() {
  const [featuredTools, categories] = await Promise.all([
    toolRepository.getFeatured(6),
    categoryRepository.getAll(),
  ]);

  return (
    <article className="flex-1 flex flex-col">
      {WebsiteSchema()}
      {OrganizationSchema()}

      <header className="px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Resize Image Online – Free Image Resizer
          </h1>
          <p className="mt-2 text-lg text-muted leading-relaxed max-w-2xl">
            Resize images online for free. Change image dimensions, convert JPG,
            PNG and WebP, and optimize image quality directly in your browser.
          </p>
        </div>
        <div className="rounded-xl border border-solid border-border bg-surface p-6 md:p-8">
          <h2 className="text-sm font-semibold text-uppercase tracking-wider text-muted mb-4">
            Search tools
          </h2>
          <GlobalSearch />
        </div>
      </header>

      <div className="flex-1 px-4 sm:px-6 lg:px-8 pb-12">
        <section className="mb-12">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-uppercase tracking-wider text-muted">
              Featured tools
            </h2>
            <Link
              href="/tools"
              className="text-xs font-medium text-accent hover:underline"
            >
              View all →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {featuredTools.map((tool) => (
              <ToolCard key={tool.slug} tool={tool} />
            ))}
          </div>
        </section>

        <section className="border-t border-solid border-border bg-surface pt-10 pb-12">
          <div className="mb-6">
            <h2 className="text-sm font-semibold text-uppercase tracking-wider text-muted">
              Browse categories
            </h2>
          </div>
          <CategoryList categories={categories} />
        </section>
      </div>
    </article>
  );
}
