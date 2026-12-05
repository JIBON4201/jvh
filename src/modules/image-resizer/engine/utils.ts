import type { ImageFormat, ProcessedImage, ResizeSettings } from "@/types/image";
import { FORMAT_EXTENSIONS, FORMAT_MIME_TYPES } from "@/types/image";

export function createObjectUrl(blob: Blob): string {
  return URL.createObjectURL(blob);
}

export function revokeObjectUrl(url: string | null): void {
  if (url) {
    URL.revokeObjectURL(url);
  }
}

export function mimeToFormat(mime: string | null): ImageFormat {
  switch (mime?.toLowerCase()) {
    case "image/png":
      return "png";
    case "image/webp":
      return "webp";
    case "image/jpeg":
    case "image/jpg":
      return "jpg";
    default:
      return "jpg";
  }
}

export function computeAspectRatio(size: { width: number; height: number }): number {
  return size.height === 0 ? 1 : size.width / size.height;
}

export function scaleDimensions(
  original: { width: number; height: number },
  maintainAspectRatio: boolean,
  targetWidth?: number,
  targetHeight?: number
): { width: number; height: number } {
  const ratio = computeAspectRatio(original);
  let width = targetWidth ?? original.width;
  let height = targetHeight ?? original.height;

  if (maintainAspectRatio) {
    // Auto-calculate only when one dimension is missing.
    // When both are explicitly provided (e.g., from a preset), respect both.
    if (targetWidth && !targetHeight) {
      height = Math.round(targetWidth / ratio);
    } else if (targetHeight && !targetWidth) {
      width = Math.round(targetHeight * ratio);
    }
  }

  return { width: Math.max(1, Math.round(width)), height: Math.max(1, Math.round(height)) };
}

export function computeOutputSize(
  original: { width: number; height: number },
  settings: ResizeSettings
): { width: number; height: number } {
  if (settings.mode === "percentage") {
    const scale = Math.max(0.01, settings.percentage / 100);
    return scaleDimensions(
      original,
      settings.maintainAspectRatio,
      Math.round(original.width * scale),
      Math.round(original.height * scale)
    );
  }
  return scaleDimensions(
    original,
    settings.maintainAspectRatio,
    settings.width,
    settings.height
  );
}

export function validateDimensions(
  width: number,
  height: number,
  maxDimensions: number,
  maxPixels: number
): { valid: boolean; message?: string } {
  if (!width || !height || width < 1 || height < 1) {
    return { valid: false, message: "Dimensions must be greater than zero." };
  }
  if (width > maxDimensions || height > maxDimensions) {
    return {
      valid: false,
      message: `Each dimension must not exceed ${maxDimensions} px.`,
    };
  }
  if (width * height > maxPixels) {
    return {
      valid: false,
      message: `Total pixel count must not exceed ${(maxPixels / 1e6).toFixed(0)} MP.`,
    };
  }
  return { valid: true };
}

export function buildResult(
  id: string,
  blob: Blob,
  size: { width: number; height: number },
  format: ImageFormat,
  originalFileSize: number,
  originalSize: { width: number; height: number },
): ProcessedImage {
  const url = URL.createObjectURL(blob);
  const reductionPercent =
    originalFileSize > 0 && blob.size < originalFileSize
      ? Math.round(((originalFileSize - blob.size) / originalFileSize) * 100)
      : null;

  return {
    id,
    blob,
    url,
    size,
    fileSize: blob.size,
    format,
    originalFileSize,
    originalSize,
    reductionPercent,
  };
}

export function getDefaultFilename(
  originalName: string,
  format: ImageFormat
): string {
  const base = originalName
    .replace(/\.[^/.]+$/, "")
    .replace(/[^a-z0-9_-]/gi, "-")
    .toLowerCase()
    .slice(0, 60) || "image";
  const ext = FORMAT_EXTENSIONS[format] ?? "jpg";
  return `${base}-resized.${ext}`;
}

export function getMimeType(format: ImageFormat, originalMime: string | null): string {
  if (format === "original") {
    return FORMAT_MIME_TYPES[mimeToFormat(originalMime)] ?? "image/jpeg";
  }
  return FORMAT_MIME_TYPES[format] ?? "image/jpeg";
}
