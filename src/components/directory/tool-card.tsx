import Link from "next/link";
import type { ToolDefinition } from "@/types/tool";

export function ToolCard({ tool }: { tool: ToolDefinition }) {
  return (
    <article className="rounded-xl border border-solid border-border bg-background p-5 hover:shadow-sm transition-shadow">
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/10 text-accent text-sm font-bold">
            {tool.icon.label ?? tool.name.charAt(0)}
          </span>
          <div>
            <h3 className="text-sm font-semibold text-foreground">{tool.name}</h3>
            <p className="text-xs text-muted line-clamp-2">{tool.description}</p>
          </div>
        </div>
        <div className="flex items-center justify-between text-xs text-muted">
          <span>{tool.categoryId}</span>
          <Link
            href={`/tools/${tool.slug}`}
            className="flex items-center gap-1 text-accent font-medium hover:underline"
          >
            Open tool
            <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5L6 15" />
            </svg>
          </Link>
        </div>
      </div>
    </article>
  );
}
