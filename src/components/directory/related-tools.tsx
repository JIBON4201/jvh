import Link from "next/link";
import type { ToolDefinition } from "@/types/tool";

interface RelatedToolsProps {
  tools: ToolDefinition[];
}

export function RelatedTools({
  tools: providedTools,
}: RelatedToolsProps) {
  const tools = providedTools;

  if (tools.length === 0) return null;

  return (
    <section className="border-t border-solid border-border bg-surface pt-10 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h2 className="text-sm font-semibold text-uppercase tracking-wider text-muted">
          Related tools
        </h2>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {tools.map((t) => (
          <Link
            key={t.slug}
            href={`/tools/${t.slug}`}
            className="flex flex-col gap-3 rounded-xl border border-solid border-border bg-background p-4 hover:shadow-sm transition-shadow"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/10 text-accent text-sm font-bold">
                {t.icon.label ?? t.name.charAt(0)}
              </span>
              <h3 className="text-sm font-semibold text-foreground">{t.name}</h3>
            </div>
            <p className="text-xs text-muted line-clamp-2">{t.description}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
