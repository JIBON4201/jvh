import type { Metadata } from "next";
import type { ToolDefinition, ToolCategory } from "@/types/tool";
import { siteUrl } from "@/core/lib/site";

export function getToolMetadata(tool: ToolDefinition): Metadata {
  return {
    title: tool.seo.title,
    description: tool.seo.description,
    keywords: tool.keywords,
    alternates: {
      canonical: siteUrl(tool.seo.canonicalUrl || `/tools/${tool.slug}`),
    },
    openGraph: {
      title: tool.seo.title,
      description: tool.seo.description,
      url: siteUrl(tool.seo.canonicalUrl || `/tools/${tool.slug}`),
      type: "website",
      siteName: "AI Tool Hub",
    },
    twitter: {
      card: "summary",
      title: tool.seo.title,
      description: tool.seo.description,
    },
    robots: { index: true, follow: true },
  };
}

export function getCategoryMetadata(category: ToolCategory): Metadata {
  return {
    title: category.seoTitle || `${category.name} – AI Tool Hub`,
    description: category.seoDescription || category.description,
    alternates: {
      canonical: siteUrl(`/categories/${category.slug}`),
    },
    openGraph: {
      title: category.seoTitle || `${category.name} – AI Tool Hub`,
      description: category.seoDescription || category.description,
      url: siteUrl(`/categories/${category.slug}`),
      type: "website",
      siteName: "AI Tool Hub",
    },
    twitter: {
      card: "summary",
      title: category.seoTitle || `${category.name} – AI Tool Hub`,
      description: category.seoDescription || category.description,
    },
    robots: { index: true, follow: true },
  };
}

export function getHomepageMetadata(): Metadata {
  return {
    title: "Resize Image Online – Free Image Resizer | AI Tool Hub",
    description:
      "Resize images online for free. Change image dimensions, convert JPG, PNG and WebP, and optimize image quality directly in your browser. No uploads — everything processes locally.",
    keywords: [
      "resize image",
      "image resizer online",
      "resize image online free",
      "free photo resizer",
      "image resizer",
      "online photo resizer",
    ],
    alternates: {
      canonical: siteUrl("/"),
    },
    openGraph: {
      title: "Resize Image Online – Free Image Resizer | AI Tool Hub",
      description:
        "Resize images online for free. Change image dimensions, convert JPG, PNG and WebP, and optimize image quality directly in your browser.",
      url: siteUrl("/"),
      type: "website",
      siteName: "AI Tool Hub",
    },
    twitter: {
      card: "summary",
      title: "Resize Image Online – Free Image Resizer | AI Tool Hub",
      description:
        "Resize images online for free. Change image dimensions, convert JPG, PNG and WebP, and optimize image quality directly in your browser.",
    },
    robots: { index: true, follow: true },
  };
}
