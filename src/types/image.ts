export type ImageFormat = "original" | "jpg" | "png" | "webp";

export interface ImageSize {
  width: number;
  height: number;
}

export interface ResizeSettings {
  mode: "custom" | "percentage";
  width: number;
  height: number;
  maintainAspectRatio: boolean;
  percentage: number;
  format: ImageFormat;
  quality: number;
}

export interface Preset {
  value: string;
  label: string;
  width: number;
  height: number;
}

export interface ProcessedImage {
  id: string;
  blob: Blob;
  url: string;
  size: ImageSize;
  fileSize: number;
  format: ImageFormat;
  originalFileSize: number;
  originalSize: ImageSize;
  reductionPercent: number | null;
}

export interface BatchItem {
  id: string;
  name: string;
  file: File;
  status: "idle" | "processing" | "done" | "error";
  result?: ProcessedImage;
  error?: string;
  progress: number;
}

export interface UploadError {
  code: "invalid_type" | "too_large" | "decode_failed" | "too_large_dimensions";
  message: string;
}

export interface AppConfig {
  maxFileSize: number; // bytes
  maxDimensions: number; // max width or height in px
  maxPixels: number; // max total pixel count
  defaultQuality: number;
  supportedTypes: string[];
}

export const DEFAULT_CONFIG: AppConfig = {
  maxFileSize: 10 * 1024 * 1024, // 10 MB
  maxDimensions: 4000,
  maxPixels: 16 * 1024 * 1024, // 16 MP
  defaultQuality: 85,
  supportedTypes: ["image/jpeg", "image/jpg", "image/png", "image/webp"],
};

export const FORMAT_LABELS: Record<ImageFormat, string> = {
  original: "Original Format",
  jpg: "JPG",
  png: "PNG",
  webp: "WebP",
};

export const FORMAT_EXTENSIONS: Record<ImageFormat, string> = {
  original: "jpg",
  jpg: "jpg",
  png: "png",
  webp: "webp",
};

export const FORMAT_MIME_TYPES: Record<ImageFormat, string> = {
  original: "image/jpeg",
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

export function formatBytes(bytes: number, decimals = 2): string {
  if (!+bytes) return "0 B";
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
}

export function formatDimension(value: number): string {
  return Math.round(value).toString() + " px";
}

export function isLossyFormat(format: ImageFormat): boolean {
  return format === "jpg" || format === "webp";
}

export function supportsFormat(format: ImageFormat): boolean {
  if (format === "original" || format === "png") return true;
  if (format === "jpg") return true;
  if (format === "webp") {
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 1;
      canvas.height = 1;
      return typeof canvas.toBlob === "function";
    } catch {
      return false;
    }
  }
  return false;
}
