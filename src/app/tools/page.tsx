import Link from "next/link";
import { Metadata } from "next";
import { toolRepository } from "@/core/repositories/tool-repository";
import { categoryRepository } from "@/core/repositories/category-repository";
import { ToolsGrid } from "@/components/directory/tools-grid";
import { EmptyState } from "@/components/shared/empty-state";
import { GlobalSearch } from "@/components/search/global-search";
import { WebsiteSchema, OrganizationSchema } from "@/lib/seo/schema";
import type { ToolStatus } from "@/types/tool";
import { siteUrl } from "@/core/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Resize Image Online – All Free Tools | AI Tool Hub",
    description:
      "Browse all free online tools. Resize images, compress files, convert formats, and more — all processed locally in your browser.",
    alternates: {
      canonical: siteUrl("/tools"),
    },
    openGraph: {
      title: "Resize Image Online – All Free Tools | AI Tool Hub",
      description:
        "Browse all free online tools. Resize images, compress files, convert formats, and more — all processed locally in your browser.",
      url: siteUrl("/tools"),
      type: "website",
      siteName: "AI Tool Hub",
    },
    twitter: {
      card: "summary",
      title: "Resize Image Online – All Free Tools | AI Tool Hub",
      description:
        "Browse all free online tools. Resize images, compress files, convert formats, and more — all processed locally in your browser.",
    },
    robots: { index: true, follow: true },
  };
}

interface ToolsPageProps {
  searchParams: { [key: string]: string | string[] | undefined };
}

export default async function ToolsPage({
  searchParams,
}: ToolsPageProps) {
  const query = (searchParams.q as string) || "";
  const categoryId = (searchParams.category as string) || undefined;
  const status = (searchParams.status as ToolStatus) || "published";

  const [tools, categories] = await Promise.all([
    toolRepository.getAll({
      query: query || undefined,
      categoryId,
      status,
      limit: 50,
    }),
    categoryRepository.getAll(),
  ]);

  return (
    <article className="flex-1 flex flex-col">
      {WebsiteSchema()}
      {OrganizationSchema()}

      <header className="px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-8">
          <nav className="flex items-center gap-1 text-xs text-muted" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
            <span aria-hidden="true">&rsaquo;</span>
            <span className="text-foreground/60">All Tools</span>
          </nav>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            All Tools
          </h1>
          <p className="mt-2 text-lg text-muted leading-relaxed max-w-2xl">
            Browse our complete directory of free online tools. All processing
            happens locally in your browser.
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
        <div className="flex flex-col lg:flex-row gap-6">
          <aside className="lg:w-64 flex-shrink-0">
            <h3 className="text-xs font-semibold text-uppercase tracking-wider text-muted mb-4">
              Categories
            </h3>
            <div className="space-y-2">
              <LinkCategory
                href="/tools"
                active={!categoryId}
                label="All categories"
              />
              {categories.map((category) => (
                <LinkCategory
                  key={category.slug}
                  href={`/tools?category=${category.id}`}
                  active={categoryId === category.id}
                  label={category.name}
                />
              ))}
            </div>
          </aside>

          <main className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-sm font-semibold text-uppercase tracking-wider text-muted">
                {tools.total} tool{tools.total !== 1 ? "s" : ""}
              </h2>
            </div>

            {tools.results.length === 0 ? (
              <EmptyState
                title="No tools found"
                description={
                  query || categoryId
                    ? "Try adjusting your search or category filter."
                    : "No tools are currently available."
                }
                action={query || categoryId ? { href: "/tools", label: "Clear filters" } : undefined}
              />
            ) : (
              <ToolsGrid tools={tools.results} />
            )}

            {tools.hasMore && (
              <div className="mt-8 text-center">
                <p className="text-sm text-muted">
                  More tools available (showing {tools.results.length} of {tools.total})
                </p>
              </div>
            )}
          </main>
        </div>
      </div>
    </article>
  );
}

function LinkCategory({
  href,
  active,
  label,
}: {
  href: string;
  active: boolean;
  label: string;
}) {
  return (
    <Link
      href={href}
      className={`block px-3 py-2 rounded-lg text-sm transition-colors ${
        active
          ? "bg-accent text-white"
          : "text-foreground/70 hover:bg-surface-hover hover:text-accent"
      }`}
    >
      {label}
    </Link>
  );
}
