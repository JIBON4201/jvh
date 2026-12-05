import type { Preset } from "@/types/image";

export const PRESETS: Preset[] = [
  { value: "instagram-square", label: "Instagram Square", width: 1080, height: 1080 },
  { value: "instagram-portrait", label: "Instagram Portrait", width: 1080, height: 1350 },
  { value: "instagram-story", label: "Instagram Story", width: 1080, height: 1920 },
  { value: "facebook-post", label: "Facebook Post", width: 1200, height: 630 },
  { value: "youtube-thumbnail", label: "YouTube Thumbnail", width: 1280, height: 720 },
  { value: "pinterest-pin", label: "Pinterest Pin", width: 1000, height: 1500 },
  { value: "hd", label: "HD", width: 1920, height: 1080 },
  { value: "full-hd", label: "Full HD", width: 1920, height: 1080 },
  { value: "custom", label: "Custom Size", width: 0, height: 0 },
];

export const CUSTOM_PRESET = "custom";

export function findPreset(value: string): Preset | undefined {
  return PRESETS.find((p) => p.value === value);
}

export function isCustomPreset(value: string): boolean {
  return value === CUSTOM_PRESET;
}
