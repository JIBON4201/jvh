import Link from "next/link";

export default function NotFound() {
  return (
    <article className="flex-1 flex flex-col">
      <header className="px-4 py-6 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Page not found
        </h1>
        <p className="mt-2 text-lg text-muted">
          The page or tool you’re looking for doesn’t exist.
        </p>
      </header>
      <div className="flex-1 px-4 sm:px-6 lg:px-8 pb-12">
        <div className="text-center py-16">
          <h2 className="text-lg font-semibold text-foreground">
            Try something else
          </h2>
          <p className="mt-2 text-muted">
            Browse our available tools or go back to the homepage.
          </p>
          <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-white hover:bg-accent-hover transition-colors"
            >
              Go to homepage
              <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5L6 15" />
              </svg>
            </Link>
            <Link
              href="/tools"
              className="inline-flex items-center gap-2 rounded-lg border border-solid border-border bg-background px-5 py-2.5 text-sm font-semibold text-foreground hover:bg-surface transition-colors"
            >
              Browse all tools
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
