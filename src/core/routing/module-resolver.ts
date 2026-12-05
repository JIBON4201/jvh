import type { ToolModule } from "@/types/tool";

// Explicit registry of available tool modules.
// Keys must match ToolDefinition.moduleKey values.
// Modules are lazy-loaded via dynamic import to avoid loading
// unrelated tool code on pages that don't need them.
const MODULE_LOADERS: Record<
  string,
  () => Promise<{ default: React.ComponentType<{ tool: import("@/types/tool").ToolDefinition }> }>
> = {
  "image-resizer": () =>
    import("@/modules/image-resizer").then((mod) => ({
      default: mod.default,
    })),
};

export function isModuleRegistered(moduleKey: string): boolean {
  return moduleKey in MODULE_LOADERS;
}

export function getAvailableModuleKeys(): string[] {
  return Object.keys(MODULE_LOADERS);
}

export async function resolveToolModule(
  moduleKey: string
): Promise<ToolModule | null> {
  if (!isModuleRegistered(moduleKey)) {
    return null;
  }
  const loader = MODULE_LOADERS[moduleKey];
  const mod = await loader();
  return {
    default: mod.default,
  };
}
