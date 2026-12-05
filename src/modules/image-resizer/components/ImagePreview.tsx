"use client";

import { formatBytes } from "@/types/image";
import { useEffect, useRef, useState } from "react";

interface ImagePreviewProps {
  src: string;
  alt: string;
  label: string;
  size: { width: number; height: number };
  fileSize: number;
  mime?: string | null;
}

export function ImagePreview({
  src,
  alt,
  label,
  size,
  fileSize,
  mime,
}: ImagePreviewProps) {
  const [naturalSize, setNaturalSize] = useState<{
    width: number;
    height: number;
  } | null>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const img = imgRef.current;
    if (!img) return;
    const onLoad = () => {
      setNaturalSize({ width: img.naturalWidth, height: img.naturalHeight });
    };
    img.addEventListener("load", onLoad);
    if (img.complete && img.naturalWidth) {
      onLoad();
    }
    return () => img.removeEventListener("load", onLoad);
  }, [src]);

  const displaySize =
    size.width > 0 && size.height > 0
      ? size
      : naturalSize ?? { width: 0, height: 0 };

  return (
    <figure className="flex flex-col items-center gap-3">
      <figcaption className="text-sm font-semibold text-foreground">{label}</figcaption>
      <div className="relative w-full max-w-md rounded-xl border border-solid border-border bg-surface overflow-hidden shadow-sm">
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          className="w-full h-auto block max-h-[400px] object-contain bg-surface"
          style={{ maxHeight: 400 }}
        />
      </div>
      <div className="w-full max-w-md flex flex-col gap-1 text-sm text-muted">
        <div className="flex justify-between">
          <span>Dimensions</span>
          <span className="text-foreground/80 font-mono">
            {displaySize.width} × {displaySize.height}
          </span>
        </div>
        <div className="flex justify-between">
          <span>File size</span>
          <span className="text-foreground/80 font-mono">{formatBytes(fileSize)}</span>
        </div>
        {mime && (
          <div className="flex justify-between">
            <span>Format</span>
            <span className="text-foreground/80 font-mono">{mime.split("/")[1]?.toUpperCase()}</span>
          </div>
        )}
      </div>
    </figure>
  );
}

export interface BeforeAfterProps {
  original: { src: string; alt: string; size: { width: number; height: number }; fileSize: number; mime?: string | null };
  resized: {
    src: string;
    alt: string;
    size: { width: number; height: number };
    fileSize: number;
    mime?: string | null;
    reductionPercent: number | null;
  };
}

export function BeforeAfter({ original, resized }: BeforeAfterProps) {
  return (
    <section className="grid gap-4 md:grid-cols-2">
      <ImagePreview
        src={original.src}
        alt={original.alt}
        label="Original"
        size={original.size}
        fileSize={original.fileSize}
        mime={original.mime}
      />
      <ImagePreview
        src={resized.src}
        alt={resized.alt}
        label="Resized"
        size={resized.size}
        fileSize={resized.fileSize}
        mime={resized.mime}
      />
    </section>
  );
}
