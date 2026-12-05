"use client";

import type { ProcessedImage, ResizeSettings } from "@/types/image";
import { formatBytes } from "@/types/image";
import { buildProcessedImage, processImage } from "../engine/resize";
import { isFormatSupported } from "../engine/convert";
import { revokeObjectUrl, mimeToFormat } from "../engine/utils";
import { UploadArea } from "./UploadArea";
import type { UploadedFile } from "./UploadArea";
import { ResizeControls } from "./ResizeControls";
import { ImagePreview, BeforeAfter } from "./ImagePreview";
import { DownloadPanel } from "./DownloadPanel";
import { BatchPanel } from "./BatchPanel";
import { useCallback, useEffect, useMemo, useState } from "react";

const DEFAULT_SETTINGS: ResizeSettings = {
  mode: "custom",
  width: 0,
  height: 0,
  maintainAspectRatio: true,
  percentage: 100,
  format: "original",
  quality: 85,
};

const CONFIG = {
  maxFileSize: 10 * 1024 * 1024,
  maxDimensions: 4000,
  maxPixels: 16 * 1024 * 1024,
  defaultQuality: 85,
  supportedTypes: ["image/jpeg", "image/jpg", "image/png", "image/webp"],
};

interface BatchItem {
  id: string;
  name: string;
  file: File;
  status: "idle" | "processing" | "done" | "error";
  result?: ProcessedImage;
  error?: string;
  progress: number;
}

export default function ImageResizerModule() {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [settings, setSettings] = useState<ResizeSettings>({ ...DEFAULT_SETTINGS });
  const [results, setResults] = useState<Map<string, ProcessedImage>>(new Map());
  const [batch, setBatch] = useState<Map<string, BatchItem>>(new Map());
  const [processing, setProcessing] = useState<Set<string>>(new Set());
  const [zipping, setZipping] = useState(false);
  const [dimensions, setDimensions] = useState<Map<string, { width: number; height: number }>>(
    new Map()
  );
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);
  const [downloadStatus, setDownloadStatus] = useState<"idle" | "success" | "error">("idle");
  const [downloadMessage, setDownloadMessage] = useState<string | null>(null);

  const activeFile = useMemo(() => files.find((f) => f.id === activeId), [files, activeId]);
  const activeResult = useMemo(
    () => (activeId ? results.get(activeId) : undefined),
    [results, activeId]
  );
  const activeDims = useMemo(() => dimensions.get(activeId ?? "") ?? null, [
    dimensions,
    activeId,
  ]);

  useEffect(() => {
    return () => {
      for (const r of results.values()) {
        revokeObjectUrl(r.url);
      }
      for (const f of files) {
        URL.revokeObjectURL(f.previewUrl);
      }
    };
  }, [files, results]);

  const readDimensions = useCallback((file: File, previewUrl: string, id: string) => {
    const img = new Image();
    img.onload = () => {
      const naturalWidth = img.naturalWidth;
      const naturalHeight = img.naturalHeight;
      setDimensions((prev: Map<string, { width: number; height: number }>) => {
        const next = new Map(prev);
        next.set(id, { width: naturalWidth, height: naturalHeight });
        return next;
      });
      setSettings((prev: ResizeSettings) => ({
        ...prev,
        width: naturalWidth,
        height: naturalHeight,
      }));
    };
    img.src = previewUrl;
  }, []);

  const handleFilesAdded = useCallback(
    (added: UploadedFile[]) => {
      setFiles((prev: UploadedFile[]) => [...prev, ...added]);
      setBatch((prev: Map<string, BatchItem>) => {
        const next = new Map(prev);
        for (const f of added) {
          if (!next.has(f.id)) {
            next.set(f.id, {
              id: f.id,
              name: f.file.name,
              file: f.file,
              status: "idle",
              progress: 0,
            });
          }
        }
        return next;
      });
      for (const f of added) {
        readDimensions(f.file, f.previewUrl, f.id);
      }
      if (!activeId && added.length) {
        setActiveId(added[0].id);
        // readDimensions is async; settings will be updated once dimensions load
        setSettings({ ...DEFAULT_SETTINGS, width: 0, height: 0 });
      }
    },
    [activeId, readDimensions]
  );

  const handleRemoveFile = useCallback((id: string) => {
    const file = files.find((f) => f.id === id);
    if (file) {
      URL.revokeObjectURL(file.previewUrl);
    }
    setResults((prev: Map<string, ProcessedImage>) => {
      const next = new Map(prev);
      const r = next.get(id);
      if (r) {
        revokeObjectUrl(r.url);
      }
      next.delete(id);
      return next;
    });
    setBatch((prev: Map<string, BatchItem>) => {
      const next = new Map(prev);
      next.delete(id);
      return next;
    });
    setDimensions((prev: Map<string, { width: number; height: number }>) => {
      const next = new Map(prev);
      next.delete(id);
      return next;
    });
    setFiles((prev: UploadedFile[]) => prev.filter((f) => f.id !== id));
    if (activeId === id) {
      const remaining = files.filter((f) => f.id !== id);
      setActiveId(remaining[0]?.id ?? null);
      if (!remaining.length) {
        setSettings({ ...DEFAULT_SETTINGS });
      }
    }
  }, [files, activeId]);

  const handleSettingsChange = useCallback((next: ResizeSettings) => {
    setSettings(next);
  }, []);

  const handleResetSettings = useCallback(() => {
    const next: ResizeSettings = { ...DEFAULT_SETTINGS };
    if (activeDims) {
      next.width = activeDims.width;
      next.height = activeDims.height;
    }
    setSettings(next);
  }, [activeDims]);

  const setActive = useCallback(
    (id: string | null) => {
      setActiveId(id);
      if (id) {
        const d = dimensions.get(id);
        if (d) {
          setSettings((prev: ResizeSettings) => ({ ...prev, width: d.width, height: d.height }));
        }
      }
    },
    [dimensions]
  );

  const processSingle = useCallback(async () => {
    if (!activeFile) return;
    const id = activeFile.id;
    setProcessing((prev: Set<string>) => new Set(prev).add(id));
    setDownloadStatus("idle");
    setDownloadMessage(null);
    setToast(null);

    try {
      if (!isFormatSupported(settings.format)) {
        throw new Error(
          `Your browser does not support encoding to ${settings.format.toUpperCase()}.`
        );
      }
      // Fall back to original dimensions if settings width/height are unset.
      const effectiveSettings: ResizeSettings = {
        ...settings,
        width: settings.width || (dimensions.get(id)?.width ?? 0),
        height: settings.height || (dimensions.get(id)?.height ?? 0),
      };
      const { blob, size } = await processImage(activeFile.file, effectiveSettings, CONFIG);
      const originalSize = dimensions.get(id) ?? { width: 0, height: 0 };
      const result = await buildProcessedImage(id, activeFile.file, blob, size, settings);
      result.originalSize = originalSize;
      setResults((prev: Map<string, ProcessedImage>) => {
        const next = new Map(prev);
        const old = next.get(id);
        if (old) {
          revokeObjectUrl(old.url);
        }
        next.set(id, result);
        return next;
      });
      setToast({ message: "Image resized successfully.", type: "success" });
      setDownloadStatus("success");
      setDownloadMessage("Ready to download.");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to process the image.";
      setToast({ message, type: "error" });
      setDownloadStatus("error");
      setDownloadMessage(message);
    } finally {
      setProcessing((prev: Set<string>) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  }, [activeFile, settings, dimensions]);

  const processBatchItem = useCallback(async (item: BatchItem) => {
    setBatch((prev: Map<string, BatchItem>) => {
      const next = new Map(prev);
      const cur = next.get(item.id);
      if (cur) cur.status = "processing";
      return next;
    });
    setProcessing((prev: Set<string>) => new Set(prev).add(item.id));
    try {
      if (!isFormatSupported(settings.format)) {
        throw new Error(`Unsupported output format: ${settings.format}`);
      }
      const effectiveSettings: ResizeSettings = {
        ...settings,
        width: settings.width || (dimensions.get(item.id)?.width ?? 0),
        height: settings.height || (dimensions.get(item.id)?.height ?? 0),
      };
      const { blob, size } = await processImage(item.file, effectiveSettings, CONFIG);
      const originalSize = dimensions.get(item.id) ?? { width: 0, height: 0 };
      const result = await buildProcessedImage(item.id, item.file, blob, size, settings);
      result.originalSize = originalSize;
      setResults((prev: Map<string, ProcessedImage>) => {
        const next = new Map(prev);
        const old = next.get(item.id);
        if (old) {
          revokeObjectUrl(old.url);
        }
        next.set(item.id, result);
        return next;
      });
      setBatch((prev: Map<string, BatchItem>) => {
        const next = new Map(prev);
        const cur = next.get(item.id);
        if (cur) {
          cur.status = "done";
          cur.result = result;
        }
        return next;
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to process image.";
      setBatch((prev: Map<string, BatchItem>) => {
        const next = new Map(prev);
        const cur = next.get(item.id);
        if (cur) {
          cur.status = "error";
          cur.error = message;
        }
        return next;
      });
      setToast({ message, type: "error" });
    } finally {
      setProcessing((prev) => {
        const next = new Set(prev);
        next.delete(item.id);
        return next;
      });
    }
  }, [dimensions, settings]);

  const processAll = useCallback(async () => {
    const items = Array.from(batch.values()).filter((i) => i.status === "idle");
    if (!items.length) return;
    const concurrency = 3;
    let index = 0;
    const run = async () => {
      while (index < items.length) {
        await processBatchItem(items[index++]);
      }
    };
    await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, () => run()));
  }, [batch, processBatchItem]);

  const handleDownload = useCallback(() => {
    if (!activeResult || !activeFile) return;
    const base = activeFile.file.name.replace(/\.[^/.]+$/, "") || "image";
    const ext =
      activeResult.format === "original"
        ? mimeToFormat(activeFile.file.type)
        : activeResult.format;
    const filename = `${base.replace(/[^a-z0-9_-]/gi, "-").toLowerCase()}-resized.${ext}`;
    const a = document.createElement("a");
    a.href = activeResult.url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setDownloadStatus("success");
    setDownloadMessage("Download started.");
  }, [activeResult, activeFile]);

  const handleDownloadItem = useCallback((item: BatchItem) => {
    if (!item.result) return;
    const base = item.name.replace(/\.[^/.]+$/, "") || "image";
    const ext =
      item.result.format === "original"
        ? mimeToFormat(item.file.type)
        : item.result.format;
    const filename = `${base.replace(/[^a-z0-9_-]/gi, "-").toLowerCase()}-resized.${ext}`;
    const a = document.createElement("a");
    a.href = item.result.url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }, []);

  const handleDownloadAll = useCallback(async (blob: Blob) => {
    setZipping(true);
    try {
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "image-resizer-batch.zip";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setDownloadStatus("success");
      setDownloadMessage("Batch ZIP downloaded.");
    } finally {
      setZipping(false);
    }
  }, []);

  const handleProcessAnother = useCallback(() => {
    if (activeId) {
      setResults((prev: Map<string, ProcessedImage>) => {
        const next = new Map(prev);
        const r = next.get(activeId);
        if (r) {
          revokeObjectUrl(r.url);
        }
        next.delete(activeId);
        return next;
      });
    }
    setDownloadStatus("idle");
    setDownloadMessage(null);
  }, [activeId]);

  const dismissToast = useCallback(() => setToast(null), []);

  const singleMode = files.length === 1 && !!activeFile;
  const batchItems = useMemo(() => Array.from(batch.values()), [batch]);
  const settingsWithDims = useMemo(() => {
    if (!activeDims) return settings;
    return {
      ...settings,
      width: settings.width || activeDims.width,
      height: settings.height || activeDims.height,
    };
  }, [settings, activeDims]);

  return (
    <div className="flex flex-col gap-6">
      {toast && (
        <div
          role="alert"
          className={`fixed inset-x-0 top-16 z-50 flex justify-center px-4 sm:translate-y-0 transition-transform rounded-md border border-solid px-6 py-4 text-sm ${
            toast.type === "success"
              ? "border-success bg-success/10 text-success"
              : "border-error bg-error/10 text-error"
          }`}
        >
          {toast.message}
          <button
            onClick={dismissToast}
            className="ml-4 rounded inset-y-0 right-0 flex items-center pr-3 text-xs"
            aria-label="Dismiss"
          >
            <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      )}

      <section className="flex flex-col lg:flex-row gap-6">
        <aside className="flex-none w-full lg:w-80 flex-shrink-0">
          <UploadArea
            onFiles={handleFilesAdded}
            multiple
            maxFileSize={CONFIG.maxFileSize}
            disabled={processing.size > 0}
          />

          {files.length > 0 && (
            <div className="mt-4 flex flex-col gap-2">
              <h2 className="text-xs font-semibold text-uppercase tracking-wider text-muted">
                Selected images
              </h2>
              <div className="max-h-40 overflow-y-auto rounded-lg border border-solid border-border bg-background">
                <ul className="divide-y divide-border">
                  {files.map((f) => (
                    <li key={f.id} className="p-3 flex items-center gap-3 cursor-pointer group hover:bg-surface">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setActive(f.id);
                        }}
                        className={`flex-1 flex items-center gap-2 text-sm truncate text-foreground/80 ${
                          activeId === f.id
                            ? "text-accent font-medium"
                            : "hover:text-foreground"
                        }`}
                      >
                        {f.file.name}
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveFile(f.id);
                        }}
                        className="rounded p-1.5 text-error/70 hover:text-error hover:bg-error/10 transition-colors"
                        aria-label={`Remove ${f.file.name}`}
                      >
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
              <p className="text-xs text-muted">
                {formatBytes(files.reduce((s, f) => s + f.file.size, 0))} total
              </p>
            </div>
          )}
        </aside>

        <main className="flex-1 min-w-0">
          {!activeFile ? (
            <section className="rounded-xl border border-solid border-border bg-surface p-8 text-center">
              <h2 className="text-sm font-semibold text-foreground">No image selected</h2>
              <p className="text-sm text-muted mt-1">
                Upload an image to begin resizing.
              </p>
            </section>
          ) : singleMode ? (
            <SingleView
              file={activeFile}
              settings={settingsWithDims}
              onSettingsChange={handleSettingsChange}
              onReset={handleResetSettings}
              originalSize={activeDims}
              result={activeResult}
              processing={processing.has(activeId ?? "")}
              onProcess={processSingle}
              onDownload={handleDownload}
              onProcessAnother={handleProcessAnother}
              downloadStatus={downloadStatus}
              downloadMessage={downloadMessage}
            />
          ) : (
            <BatchView
              items={batchItems}
              settings={settings}
              onSettingsChange={handleSettingsChange}
              onReset={handleResetSettings}
              processing={processing.size > 0}
              zipping={zipping}
              onProcessItem={processBatchItem}
              onProcessAll={processAll}
              onDownloadItem={handleDownloadItem}
              onDownloadAll={handleDownloadAll}
            />
          )}
        </main>
      </section>
    </div>
  );
}

interface SingleViewProps {
  file: UploadedFile;
  settings: ResizeSettings;
  onSettingsChange: (s: ResizeSettings) => void;
  onReset: () => void;
  originalSize: { width: number; height: number } | null;
  result: ProcessedImage | undefined;
  processing: boolean;
  onProcess: () => void;
  onDownload: () => void;
  onProcessAnother: () => void;
  downloadStatus: "idle" | "success" | "error";
  downloadMessage: string | null;
}

function SingleView({
  file,
  settings,
  onSettingsChange,
  onReset,
  originalSize,
  result,
  processing,
  onProcess,
  onDownload,
  onProcessAnother,
  downloadStatus,
  downloadMessage,
}: SingleViewProps) {
  return (
    <section className="flex flex-col gap-6">
      <div className="grid gap-4 md:grid-cols-12">
        <div className="md:col-span-7">
          <div className="flex flex-col gap-3">
            <h2 className="text-sm font-semibold text-foreground">Image preview</h2>
            <ImagePreview
              src={file.previewUrl}
              alt={`Original image: ${file.file.name}`}
              label="Original"
              size={originalSize ?? { width: 0, height: 0 }}
              fileSize={file.file.size}
              mime={file.file.type}
            />
          </div>
        </div>
        <div className="md:col-span-5">
          <ResizeControls
            settings={settings}
            onSettingsChange={onSettingsChange}
            originalSize={originalSize}
            onReset={onReset}
          />
        </div>
      </div>

      {result && !processing ? (
        <>
          <BeforeAfter
            original={{
              src: file.previewUrl,
              alt: `Original: ${file.file.name}`,
              size: originalSize ?? { width: 0, height: 0 },
              fileSize: file.file.size,
              mime: file.file.type,
            }}
            resized={{
              src: result.url,
              alt: "Resized image",
              size: result.size,
              fileSize: result.fileSize,
              mime:
                result.format === "original" ? file.file.type : undefined,
              reductionPercent: result.reductionPercent,
            }}
          />
          <DownloadPanel
            result={result}
            originalName={file.file.name}
            originalMime={file.file.type}
            onDownload={onDownload}
            onProcessAnother={onProcessAnother}
            processing={false}
            status={downloadStatus}
            message={downloadMessage}
          />
        </>
      ) : (
        <div className="rounded-xl border border-solid border-border bg-surface p-6 text-center">
          <button
            disabled={processing}
            onClick={onProcess}
            className="w-full md:w-auto flex items-center justify-center gap-2 rounded-lg bg-accent px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-accent-hover transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {processing ? "Processing…" : "Resize Image"}
          </button>
          {processing && (
            <p className="mt-2 text-xs text-muted">
              Processing locally in your browser…
            </p>
          )}
        </div>
      )}
    </section>
  );
}

interface BatchViewProps {
  items: BatchItem[];
  settings: ResizeSettings;
  onSettingsChange: (s: ResizeSettings) => void;
  onReset: () => void;
  processing: boolean;
  zipping: boolean;
  onProcessItem: (item: BatchItem) => void;
  onProcessAll: () => void;
  onDownloadItem: (item: BatchItem) => void;
  onDownloadAll: (blob: Blob) => void;
}

function BatchView({
  items,
  settings,
  onSettingsChange,
  onReset,
  processing,
  zipping,
  onProcessItem,
  onProcessAll,
  onDownloadItem,
  onDownloadAll,
}: BatchViewProps) {
  const canProcess = items.some((i) => i.status === "idle");
  const done = items.filter((i) => i.status === "done").length;

  return (
    <section className="flex flex-col gap-6">
      <div className="rounded-xl border border-solid border-border bg-surface p-6">
        <h2 className="text-sm font-semibold text-foreground">Batch resize settings</h2>
        <p className="text-sm text-muted mt-1">
          Settings below apply to all queued images.
        </p>
        <ResizeControls
          settings={settings}
          onSettingsChange={onSettingsChange}
          originalSize={null}
          onReset={onReset}
        />
      </div>

      <BatchPanel
        items={items}
        settings={{ format: settings.format }}
        processingAll={processing}
        zipping={zipping}
        onProcessItem={onProcessItem}
        onProcessAll={onProcessAll}
        onDownloadItem={onDownloadItem}
        onDownloadAll={onDownloadAll}
        canProcess={canProcess}
      />

      {done > 0 && (
        <div className="rounded-md border border-solid border-success bg-success/10 px-4 py-3 text-sm text-success">
          {done} image(s) ready for download.
        </div>
      )}
    </section>
  );
}
