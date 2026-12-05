import Link from "next/link";
import { toolRepository } from "@/core/repositories/tool-repository";
import { ToolCard } from "@/components/directory/tool-card";

export async function FeaturedTools() {
  const tools = await toolRepository.getFeatured(6);
  return (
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
        {tools.map((tool) => (
          <ToolCard key={tool.slug} tool={tool} />
        ))}
      </div>
    </section>
  );
}
