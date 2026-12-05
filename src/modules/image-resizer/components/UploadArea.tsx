"use client";

import { useCallback, useRef, useState } from "react";
import { formatBytes } from "@/types/image";
import { DEFAULT_CONFIG } from "@/types/image";

export interface UploadedFile {
  id: string;
  file: File;
  previewUrl: string;
}

export interface UploadAreaProps {
  onFiles: (files: UploadedFile[]) => void;
  multiple?: boolean;
  accept?: string[];
  maxFileSize?: number;
  disabled?: boolean;
}

const ACCEPT_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
const ACCEPT_STRING = "image/jpeg,image/jpg,image/png,image/webp";

export function UploadArea({
  onFiles,
  multiple = false,
  accept = ACCEPT_TYPES,
  maxFileSize = DEFAULT_CONFIG.maxFileSize,
  disabled = false,
}: UploadAreaProps) {
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = useCallback(
    (fileList: FileList | null) => {
      if (!fileList) return;
      const files = Array.from(fileList);
      const accepted: UploadedFile[] = [];
      const errors: string[] = [];

      for (const file of files) {
        const validation = validateFile(file, accept, maxFileSize);
        if (!validation.valid) {
          errors.push(validation.message ?? "Invalid file.");
          continue;
        }
        const previewUrl = URL.createObjectURL(file);
        accepted.push({
          id: crypto.randomUUID(),
          file,
          previewUrl,
        });
      }

      if (errors.length) {
        setError(errors.join(" "));
      }
      if (accepted.length) {
        onFiles(accepted);
      }
    },
    [accept, maxFileSize, onFiles]
  );

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragActive(false);
      if (disabled) return;
      handleFiles(e.dataTransfer.files);
    },
    [disabled, handleFiles]
  );

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(true);
  }, []);

  const onDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
  }, []);

  const onBrowse = () => {
    inputRef.current?.click();
  };

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleFiles(e.target.files);
    e.target.value = "";
  };

  return (
    <section className="flex flex-col gap-4">
      <div
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        className={`rounded-xl border-2 border-dashed transition-all duration-200 p-8 text-center ${
          dragActive
            ? "border-accent bg-blue-50"
            : "border-border bg-surface hover:border-accent-hover"
        } ${disabled ? "opacity-50 pointer-events-none" : ""}`}
      >
        <div className="flex flex-col items-center gap-3">
          <svg className="h-8 w-8 text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
          </svg>
          <p className="text-sm font-medium text-foreground">
            {disabled ? "Uploads disabled" : "Drag & drop images here"}
          </p>
          <p className="text-xs text-muted">
            {multiple ? "Select multiple images" : "Select an image"} —
            JPG, JPEG, PNG, WebP ({formatBytes(maxFileSize)} max)
          </p>
          <button
            type="button"
            onClick={onBrowse}
            disabled={disabled}
            className="mt-2 inline-flex items-center gap-2 rounded-md border border-accent bg-accent px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-accent-hover transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            Browse files
            <input
              ref={inputRef}
              type="file"
              accept={ACCEPT_STRING}
              multiple={multiple}
              hidden
              onChange={onInputChange}
            />
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-md border border-error bg-error/10 px-4 py-3 text-sm text-error" role="alert">
          {error}
        </div>
      )}
    </section>
  );
}

function validateFile(
  file: File,
  accept: string[],
  maxFileSize: number
): { valid: boolean; message?: string } {
  if (!accept.includes(file.type)) {
    return {
      valid: false,
      message: `"${file.name}" is not a supported image type. Use JPG, JPEG, PNG or WebP.`,
    };
  }
  if (file.size > maxFileSize) {
    return {
      valid: false,
      message: `"${file.name}" exceeds the ${formatBytes(maxFileSize)} size limit.`,
    };
  }
  return { valid: true };
}
