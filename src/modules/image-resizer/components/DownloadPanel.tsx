"use client";

import type { ProcessedImage } from "@/types/image";
import { formatBytes } from "@/types/image";
import { mimeToFormat } from "../engine/utils";

interface DownloadPanelProps {
  result: ProcessedImage;
  originalName: string;
  originalMime: string | null;
  onDownload: () => void;
  onProcessAnother: () => void;
  processing: boolean;
  status: "idle" | "success" | "error";
  message?: string | null;
}

export function DownloadPanel({
  result,
  originalName,
  originalMime,
  onDownload,
  onProcessAnother,
  processing,
  status,
  message,
}: DownloadPanelProps) {
  const ext =
    result.format === "original" ? mimeToFormat(originalMime) : result.format;
  const filename = `${originalName.replace(/\.[^/.]+$/, "")}-resized.${ext}`;

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <h2 className="text-sm font-semibold text-foreground">Download resized image</h2>
        <p className="text-xs text-muted">
          Filename: <span className="font-mono text-foreground/80">{filename}</span>
        </p>
      </div>

      {processing ? (
        <div className="flex flex-col items-center gap-2 rounded-lg border border-solid border-border bg-surface p-6 text-center">
          <p className="text-sm text-muted">Processing your image...</p>
        </div>
      ) : null}

      {status === "error" && message && (
        <div className="rounded-md border border-solid border-error bg-error/10 px-4 py-3 text-sm text-error" role="alert">
          {message}
        </div>
      )}

      {status === "success" && message && (
        <div className="rounded-md border border-solid border-success bg-success/10 px-4 py-3 text-sm text-success" role="status">
          {message}
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3">
        <button
          disabled={processing || status === "error"}
          onClick={onDownload}
          className="flex-1 flex items-center justify-center gap-2 rounded-lg bg-accent px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-accent-hover transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {processing ? "Processing…" : "Download Image"}
        </button>
        <button
          onClick={onProcessAnother}
          className="flex-1 flex items-center justify-center gap-2 rounded-lg border border-solid border-border bg-background px-5 py-3 text-sm font-semibold text-foreground hover:bg-surface transition-colors"
        >
          Process another image
        </button>
      </div>

      <div className="flex items-center gap-2 text-xs text-muted">
        <span>New size:</span>
        <span className="font-mono text-foreground/80">
          {result.size.width} × {result.size.height}
        </span>
        <span>•</span>
        <span>File size:</span>
        <span className="font-mono text-foreground/80">{formatBytes(result.fileSize)}</span>
        {result.reductionPercent != null && (
          <>
            <span>•</span>
            <span className="font-mono text-foreground/80">
              {result.reductionPercent}% smaller
            </span>
          </>
        )}
      </div>
    </section>
  );
}
