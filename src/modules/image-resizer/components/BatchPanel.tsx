"use client";

import JSZip from "jszip";
import { formatBytes } from "@/types/image";
import type { ProcessedImage } from "@/types/image";
import { mimeToFormat } from "../engine/utils";

interface BatchItem {
  id: string;
  name: string;
  file: File;
  status: "idle" | "processing" | "done" | "error";
  result?: ProcessedImage;
  error?: string;
  progress: number;
}

interface BatchPanelProps {
  items: BatchItem[];
  settings: { format: string };
  processingAll: boolean;
  zipping: boolean;
  onProcessItem: (item: BatchItem) => void;
  onProcessAll: () => void;
  onDownloadItem: (item: BatchItem) => void;
  onDownloadAll: (blob: Blob) => void;
  canProcess: boolean;
}

export function BatchPanel({
  items,
  settings,
  processingAll,
  zipping,
  onProcessItem,
  onProcessAll,
  onDownloadItem,
  onDownloadAll,
  canProcess,
}: BatchPanelProps) {
  const done = items.filter((i) => i.status === "done").length;
  const errors = items.filter((i) => i.status === "error").length;

  const handleDownloadAll = async () => {
    const zip = new JSZip();
    for (const item of items) {
      if (item.status === "done" && item.result) {
        zip.file(
          `${item.name.replace(/\.[^/.]+$/, "")}-resized.${
            settings.format === "original"
              ? mimeToFormat(item.file.type)
              : settings.format
          }`,
          item.result.blob
        );
      }
    }
    const blob = await zip.generateAsync({ type: "blob" });
    onDownloadAll(blob);
  };

  const handleDownloadZipClick = () => {
    void handleDownloadAll();
  };

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-solid border-border pb-4">
        <div>
          <h2 className="text-sm font-semibold text-foreground">Batch processing</h2>
          <p className="text-xs text-muted">
            {done} done{errors ? ` · ${errors} failed` : ""} of {items.length}
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          <button
            disabled={processingAll || !canProcess}
            onClick={onProcessAll}
            className="flex-1 flex items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-accent-hover transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {processingAll ? "Processing all…" : "Process all images"}
          </button>
          {done > 0 && (
            <button
              disabled={zipping}
              onClick={handleDownloadZipClick}
              className="flex-1 flex items-center justify-center gap-2 rounded-lg border border-solid border-border bg-background px-4 py-2 text-sm font-semibold text-foreground hover:bg-surface transition-colors disabled:opacity-60"
            >
              {zipping ? "Zipping…" : `Download all (${done})`}
            </button>
          )}
        </div>
      </div>

      <div className="max-h-64 overflow-y-auto rounded-lg border border-solid border-border bg-background">
        <ul className="divide-y divide-border">
          {items.length === 0 && (
            <li className="p-4 text-center text-xs text-muted">No images queued.</li>
          )}
          {items.map((item) => (
            <li key={item.id} className="p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <span className="text-sm truncate text-foreground/90">{item.name}</span>
                <span className="text-xs text-muted ml-auto sm:ml-0">
                  {formatBytes(item.file.size)}
                </span>
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                {item.status === "idle" && canProcess && (
                  <button
                    onClick={() => onProcessItem(item)}
                    className="rounded-md border border-solid border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground hover:bg-surface transition-colors"
                  >
                    Process
                  </button>
                )}
                {item.status === "processing" && (
                  <div className="rounded-md border border-solid border-border bg-surface px-3 py-1.5 text-xs font-medium text-muted">
                    Processing…
                  </div>
                )}
                {item.status === "done" && item.result && (
                  <button
                    onClick={() => onDownloadItem(item)}
                    className="rounded-md border border-solid border-border bg-background px-3 py-1.5 text-xs font-medium text-accent hover:bg-blue-50 transition-colors"
                  >
                    Download
                  </button>
                )}
                {item.status === "error" && (
                  <span className="rounded-md border border-solid border-error bg-error/10 px-3 py-1.5 text-xs font-medium text-error">
                    Error
                  </span>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
