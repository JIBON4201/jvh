import type { ImageFormat } from "@/types/image";
import { FORMAT_MIME_TYPES, isLossyFormat } from "@/types/image";

const CANVAS = typeof document !== "undefined" ? document.createElement("canvas") : null;

export type BlobOptions = { type: string; quality?: number };

/** Check whether the browser can encode the requested output format. */
export function isFormatSupported(format: ImageFormat): boolean {
  if (format === "original" || format === "png") return true;
  if (format === "jpg") return true;
  if (format === "webp") {
    return Boolean(CANVAS?.toBlob);
  }
  return true;
}

export function getUnsupportedFormatMessage(format: ImageFormat): string {
  return `Your browser does not support encoding to ${format.toUpperCase()}. Please choose another format.`;
}

/** Build canvas.toBlob options for the requested output format. */
export function toBlobOptions(
  format: ImageFormat,
  quality: number,
  originalMime: string | null
): BlobOptions {
  const mime =
    format === "original"
      ? (FORMAT_MIME_TYPES[mimeFromMime(originalMime)] ?? "image/jpeg")
      : (FORMAT_MIME_TYPES[format] ?? "image/jpeg");

  const options: BlobOptions = { type: mime };
  if (isLossyFormat(format)) {
    options.quality = Math.min(1, Math.max(0, quality / 100));
  }
  return options;
}

function mimeFromMime(mime: string | null): ImageFormat {
  switch (mime?.toLowerCase()) {
    case "image/png":
      return "png";
    case "image/webp":
      return "webp";
    default:
      return "jpg";
  }
}

export function blobToFormat(blob: Blob): ImageFormat {
  return (blob.type.includes("png")
    ? "png"
    : blob.type.includes("webp")
      ? "webp"
      : "jpg") as ImageFormat;
}
