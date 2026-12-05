import type { ImageFormat } from "@/types/image";
import { isLossyFormat } from "@/types/image";

export const DEFAULT_QUALITY = 85;
export const MIN_QUALITY = 1;
export const MAX_QUALITY = 100;

export function clampQuality(value: number): number {
  return Math.min(MAX_QUALITY, Math.max(MIN_QUALITY, Math.round(value)));
}

export function qualityApplies(format: ImageFormat): boolean {
  return isLossyFormat(format);
}

export function qualityDescription(format: ImageFormat): string {
  if (!qualityApplies(format)) {
    return "PNG is lossless; the quality slider does not affect PNG file size.";
  }
  return "Higher quality produces a larger file; lower quality compresses more.";
}

export function estimatedCompression(quality: number): string {
  if (quality >= 90) return "Minimal compression";
  if (quality >= 75) return "Light compression";
  if (quality >= 60) return "Moderate compression";
  if (quality >= 40) return "Strong compression";
  return "Maximum compression";
}
