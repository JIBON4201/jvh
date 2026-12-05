import type { ToolDefinition } from "@/types/tool";
import { ToolCard } from "@/components/directory/tool-card";

export function ToolsGrid({ tools }: { tools: ToolDefinition[] }) {
  if (tools.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted">No tools found.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {tools.map((tool) => (
        <ToolCard key={tool.slug} tool={tool} />
      ))}
    </div>
  );
}
