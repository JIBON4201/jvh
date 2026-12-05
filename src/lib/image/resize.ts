import type { AppConfig, ProcessedImage, ResizeSettings } from "@/types/image";
import { computeOutputSize, mimeToFormat, validateDimensions } from "@/lib/image/utils";
import { blobToFormat, isFormatSupported, getUnsupportedFormatMessage, toBlobOptions } from "@/lib/image/convert";

export class ImageProcessingError extends Error {
  constructor(message: string, public readonly code: string) {
    super(message);
    this.name = "ImageProcessingError";
  }
}

/** Load an image file into an ImageBitmap, applying EXIF orientation automatically. */
export async function loadImageBitmap(file: File): Promise<ImageBitmap> {
  const arrayBuffer = await file.arrayBuffer();
  const blob = new Blob([arrayBuffer], { type: file.type });

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(blob, {
      orientation: "from-image",
      premultiplyAlpha: "none",
      colorSpaceConversion: "none",
    } as ImageBitmapOptions & { orientation?: string });
  } catch {
    throw new ImageProcessingError(
      "Unable to decode the image file. It may be corrupted or unsupported.",
      "decode_failed"
    );
  }

  return bitmap;
}

/** Process a single image through the canvas engine. Returns the output Blob and size. */
export async function processImage(
  file: File,
  settings: ResizeSettings,
  config: AppConfig
): Promise<{ blob: Blob; size: { width: number; height: number } }> {
  if (!settings.format || !isFormatSupported(settings.format)) {
    throw new ImageProcessingError(
      getUnsupportedFormatMessage(settings.format),
      "unsupported_format"
    );
  }

  let bitmap: ImageBitmap | null = null;
  let canvas: HTMLCanvasElement | null = null;

  try {
    bitmap = await loadImageBitmap(file);
    const originalSize = { width: bitmap.width, height: bitmap.height };

    const outputSize = computeOutputSize(originalSize, settings);
    const dimensionCheck = validateDimensions(
      outputSize.width,
      outputSize.height,
      config.maxDimensions,
      config.maxPixels
    );
    if (!dimensionCheck.valid) {
      throw new ImageProcessingError(dimensionCheck.message ?? "Invalid dimensions.", "too_large_dimensions");
    }

    canvas = document.createElement("canvas");
    canvas.width = outputSize.width;
    canvas.height = outputSize.height;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) {
      throw new ImageProcessingError("Unable to create canvas rendering context.", "canvas_failed");
    }

    // Preserve transparency for formats that support it.
    // For JPG, fill with white so transparent areas don't turn black.
    if (settings.format !== "jpg") {
      ctx.clearRect(0, 0, outputSize.width, outputSize.height);
    } else {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, outputSize.width, outputSize.height);
    }

    ctx.drawImage(
      bitmap,
      0,
      0,
      bitmap.width,
      bitmap.height,
      0,
      0,
      outputSize.width,
      outputSize.height
    );

    const blobOptions = toBlobOptions(settings.format, settings.quality, file.type);

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas!.toBlob(
        (result) => resolve(result),
        blobOptions.type,
        blobOptions.quality
      );
    });

    if (!blob) {
      throw new ImageProcessingError("Failed to encode the processed image.", "encode_failed");
    }

    // Verify the output format matches the requested format.
    const outputFormat = blobToFormat(blob);
    const expectedFormat =
      settings.format === "original"
        ? mimeToFormat(file.type)
        : settings.format;
    if (outputFormat !== expectedFormat) {
      throw new ImageProcessingError(
        `Output format mismatch: expected ${expectedFormat}, got ${outputFormat}.`,
        "format_mismatch"
      );
    }

    return { blob, size: outputSize };
  } finally {
    if (bitmap) {
      bitmap.close();
    }
    if (canvas) {
      canvas.width = 1;
      canvas.height = 1;
      canvas = null;
    }
  }
}

/** Build a full ProcessedImage record from a processed blob. */
export async function buildProcessedImage(
  id: string,
  file: File,
  blob: Blob,
  size: { width: number; height: number },
  settings: ResizeSettings
): Promise<ProcessedImage> {
  const url = URL.createObjectURL(blob);
  const reductionPercent =
    file.size > 0 && blob.size < file.size
      ? Math.round(((file.size - blob.size) / file.size) * 100)
      : null;

  return {
    id,
    blob,
    url,
    size,
    fileSize: blob.size,
    format: settings.format,
    originalFileSize: file.size,
    originalSize: { width: 0, height: 0 }, // filled by caller if known
    reductionPercent,
  };
}

/** Revoke all object URLs held by processed images to prevent memory leaks. */
export function revokeResults(images: ProcessedImage[]): void {
  for (const image of images) {
    revokeObjectUrlSafe(image.url);
  }
}

function revokeObjectUrlSafe(url: string | undefined): void {
  if (typeof url === "string" && url.startsWith("blob:")) {
    try {
      URL.revokeObjectURL(url);
    } catch {
      // ignore
    }
  }
}

