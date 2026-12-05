import { Metadata } from "next";
import { categoryRepository } from "@/core/repositories/category-repository";
import { CategoryList } from "@/components/categories/category-list";
import { EmptyState } from "@/components/shared/empty-state";
import { WebsiteSchema, OrganizationSchema } from "@/lib/seo/schema";
import { siteUrl } from "@/core/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Categories – AI Tool Hub",
    description: "Browse tools by category. Find image tools, productivity tools, and more.",
    alternates: {
      canonical: siteUrl("/categories"),
    },
    openGraph: {
      title: "Categories – AI Tool Hub",
      description: "Browse tools by category. Find image tools, productivity tools, and more.",
      url: siteUrl("/categories"),
      type: "website",
      siteName: "AI Tool Hub",
    },
    twitter: {
      card: "summary",
      title: "Categories – AI Tool Hub",
      description: "Browse tools by category. Find image tools, productivity tools, and more.",
    },
    robots: { index: true, follow: true },
  };
}

export default async function CategoriesPage() {
  const categories = await categoryRepository.getAll();

  if (categories.length === 0) {
    return (
      <article className="flex-1 flex flex-col">
        {WebsiteSchema()}
        {OrganizationSchema()}
        <header className="px-4 py-6 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Categories
          </h1>
        </header>
        <div className="flex-1 px-4 sm:px-6 lg:px-8 pb-12">
          <EmptyState
            title="No categories"
            description="No categories are currently available."
          />
        </div>
      </article>
    );
  }

  return (
    <article className="flex-1 flex flex-col">
      {WebsiteSchema()}
      {OrganizationSchema()}

      <header className="px-4 py-6 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Categories
        </h1>
        <p className="mt-2 text-lg text-muted leading-relaxed max-w-2xl">
          Browse tools organized by category.
        </p>
      </header>

      <div className="flex-1 px-4 sm:px-6 lg:px-8 pb-12">
        <CategoryList categories={categories} />
      </div>
    </article>
  );
}
