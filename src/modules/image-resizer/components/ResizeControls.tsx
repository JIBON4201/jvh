"use client";

import {
  DEFAULT_QUALITY,
  clampQuality,
  qualityDescription,
  qualityApplies,
} from "../engine/compress";
import { findPreset, isCustomPreset, PRESETS } from "../engine/presets";
import type { ImageFormat, ResizeSettings } from "@/types/image";
import { computeAspectRatio } from "../engine/utils";
import { useCallback, useMemo, useState } from "react";

interface ResizeControlsProps {
  settings: ResizeSettings;
  onSettingsChange: (settings: ResizeSettings) => void;
  originalSize: { width: number; height: number } | null;
  onReset: () => void;
}

export function ResizeControls({
  settings,
  onSettingsChange,
  originalSize,
  onReset,
}: ResizeControlsProps) {
  const [percentage, setPercentageState] = useState(settings.percentage);

  const ratio = useMemo(() => {
    if (!originalSize) return 1;
    return computeAspectRatio(originalSize);
  }, [originalSize]);

  const setSettings = useCallback((next: ResizeSettings) => {
    onSettingsChange(next);
  }, [onSettingsChange]);

  const handleWidthChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = parseInt(e.target.value, 10) || 0;
      if (settings.mode === "percentage") return;
      let height = settings.height;
      if (settings.maintainAspectRatio && originalSize && value > 0) {
        height = Math.round(value / ratio);
      }
      setSettings({
        ...settings,
        mode: "custom",
        width: value,
        height: height > 0 ? height : settings.height,
      });
    },
    [settings, originalSize, ratio, setSettings]
  );

  const handleHeightChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = parseInt(e.target.value, 10) || 0;
      if (settings.mode === "percentage") return;
      let width = settings.width;
      if (settings.maintainAspectRatio && originalSize && value > 0) {
        width = Math.round(value * ratio);
      }
      setSettings({
        ...settings,
        mode: "custom",
        width: width > 0 ? width : settings.width,
        height: value,
      });
    },
    [settings, originalSize, ratio, setSettings]
  );

  const handlePercentageChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = Math.min(1000, Math.max(1, parseInt(e.target.value, 10) || 1));
      setPercentageState(value);
      setSettings({
        ...settings,
        mode: "percentage",
        percentage: value,
      });
    },
    [settings, setSettings]
  );

  const handleAspectRatioToggle = useCallback(() => {
    setSettings({ ...settings, maintainAspectRatio: !settings.maintainAspectRatio });
  }, [settings, setSettings]);

  const handleFormatChange = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      const format = e.target.value as ImageFormat;
      setSettings({ ...settings, format, mode: "custom" });
    },
    [settings, setSettings]
  );

  const handleQualityChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setSettings({ ...settings, quality: clampQuality(parseInt(e.target.value, 10) || DEFAULT_QUALITY) });
    },
    [settings, setSettings]
  );

      const handlePresetSelect = useCallback(
    (value: string) => {
      const preset = findPreset(value);
      if (!preset) return;
      if (isCustomPreset(value)) {
        setSettings({ ...settings, mode: "custom" });
        return;
      }
      // Presets always use their exact specified dimensions.
      // Aspect ratio lock does not override preset dimensions.
      setSettings({ ...settings, mode: "custom", width: preset.width, height: preset.height });
    },
    [settings, setSettings]
  );

  const handleReset = useCallback(() => {
    setPercentageState(100);
    onReset();
  }, [onReset]);

  const showQuality = qualityApplies(settings.format);

  return (
    <section className="grid gap-4">
      <div className="flex flex-col gap-2">
        <label className="text-sm font-semibold text-foreground">Resize mode</label>
        <div className="flex items-center gap-1 rounded-md border border-solid border-border bg-surface p-1">
          <button
            onClick={() => setSettings({ ...settings, mode: "custom" })}
            className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
              settings.mode === "custom"
                ? "bg-accent text-white"
                : "text-foreground/70 hover:bg-surface-hover"
            }`}
          >
            Custom dimensions
          </button>
          <button
            onClick={() => setSettings({ ...settings, mode: "percentage" })}
            className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
              settings.mode === "percentage"
                ? "bg-accent text-white"
                : "text-foreground/70 hover:bg-surface-hover"
            }`}
          >
            Resize by percentage
          </button>
        </div>
      </div>

      {settings.mode === "custom" ? (
        <>
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-sm font-semibold text-foreground">
              Dimensions (px)
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 text-xs text-accent underline decoration-accent/40 hover:decoration-accent"
              >
                Reset dimensions
              </button>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min="1"
                value={settings.width || ""}
                onChange={handleWidthChange}
                className="flex-1 rounded-md border border-solid border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent disabled:bg-surface disabled:cursor-not-allowed"
                disabled={settings.mode !== "custom"}
              />
              <span className="text-muted text-xs">×</span>
              <input
                type="number"
                min="1"
                value={settings.height || ""}
                onChange={handleHeightChange}
                className="flex-1 rounded-md border border-solid border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent disabled:bg-surface disabled:cursor-not-allowed"
                disabled={settings.mode !== "custom"}
              />
            </div>
          </div>
          <div className="flex items-center gap-2 pt-1">
            <input
              id="maintain-aspect"
              type="checkbox"
              checked={settings.maintainAspectRatio}
              onChange={handleAspectRatioToggle}
              className="rounded border-border bg-background text-accent focus:ring-accent disabled:bg-surface disabled:cursor-not-allowed"
              disabled={settings.mode !== "custom"}
            />
            <label htmlFor="maintain-aspect" className="text-sm text-foreground/90">
              Maintain aspect ratio
            </label>
          </div>
        </>
      ) : (
        <div className="flex flex-col gap-2">
          <label className="text-sm font-semibold text-foreground">Resize by percentage</label>
          <div className="relative">
            <input
              type="range"
              min="1"
              max="1000"
              step="1"
              value={percentage}
              onChange={handlePercentageChange}
              className="w-full h-2 bg-surface rounded-lg appearance-none cursor-pointer accent-accent disabled:cursor-not-allowed disabled:opacity-50"
              disabled={settings.mode !== "percentage"}
            />
            <div className="absolute -top-8 right-0 text-xs font-mono text-muted">
              {percentage}%
            </div>
          </div>
          <p className="text-xs text-muted">
            Scales both dimensions by {percentage}% of the original size.
          </p>
        </div>
      )}

      <div className="flex flex-col gap-2">
        <label className="text-sm font-semibold text-foreground">Output format</label>
        <select
          value={settings.format}
          onChange={handleFormatChange}
          className="rounded-md border border-solid border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
        >
          <option value="original">Original Format</option>
          <option value="jpg">JPG</option>
          <option value="png">PNG</option>
          <option value="webp">WebP</option>
        </select>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between text-sm font-semibold text-foreground">
          Image quality
          <span className="text-muted text-xs">{settings.quality}%</span>
        </div>
        <input
          type="range"
          min="1"
          max="100"
          value={settings.quality}
          onChange={handleQualityChange}
          className="w-full h-2 bg-surface rounded-lg appearance-none cursor-pointer accent-accent disabled:cursor-not-allowed disabled:opacity-50"
          disabled={!showQuality}
        />
        <p className="text-xs text-muted">
          {qualityDescription(settings.format)}
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm font-semibold text-foreground">Preset dimensions</label>
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((preset: { value: string; label: string; width: number; height: number }) => (
            <button
              key={preset.value}
              onClick={() => handlePresetSelect(preset.value)}
              className="rounded-md border border-solid border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground/90 hover:border-accent hover:text-accent transition-colors"
            >
              {preset.label} {preset.width}×{preset.height}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
