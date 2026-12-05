"use client";

import dynamic from "next/dynamic";
import type { ToolDefinition } from "@/types/tool";

// Tool modules are lazy-loaded at the module level so each tool's JavaScript
// is shipped in a separate chunk and only loaded when its page is visited.
// The loader functions are defined here (not inside the component body) so
// React's Rules of Hooks are never violated.
const ImageResizerModule = dynamic(
  () => import("@/modules/image-resizer").then((mod) => mod.default),
  {
    ssr: false,
    loading: () => (
      <div className="flex-1 items-center justify-center p-8">
        <p className="text-muted">Loading tool…</p>
      </div>
    ),
  }
);

const MODULE_MAP: Record<string, React.ComponentType<{ tool: ToolDefinition }>> = {
  "image-resizer": ImageResizerModule as React.ComponentType<{ tool: ToolDefinition }>,
};

export function LazyTool({ tool }: { tool: ToolDefinition }) {
  const Module = MODULE_MAP[tool.moduleKey];

  if (!Module) {
    return (
      <div className="p-8 text-center text-error">
        <p>Tool module not found.</p>
      </div>
    );
  }

  return <Module tool={tool} />;
}
