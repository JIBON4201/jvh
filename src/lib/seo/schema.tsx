import type { ToolDefinition, ToolCategory } from "@/types/tool";
import { siteUrl } from "@/core/lib/site";

/**
 * WebSite schema for the website homepage.
 */
export function WebsiteSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "AI Tool Hub",
    url: siteUrl("/"),
    description:
      "Free online tools for image resizing, compression, conversion and more. All processing happens locally in your browser.",
    publisher: {
      "@type": "Organization",
      name: "AI Tool Hub",
      url: siteUrl("/"),
    },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: siteUrl("/tools?q={search_term_string}"),
      },
      "query-input": "required name=search_term_string",
    },
    inLanguage: "en-US",
    isFamilyFriendly: true,
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

/**
 * Organization schema for the website.
 */
export function OrganizationSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "AI Tool Hub",
    url: siteUrl("/"),
    description:
      "Free online tools for image resizing, compression, conversion and more. All processing happens locally in your browser.",
    logo: siteUrl("/images/favicon.png"),
    sameAs: [],
    inLanguage: "en-US",
    isFamilyFriendly: true,
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

/**
 * WebApplication schema for an individual tool.
 */
export function WebApplicationSchema(tool: ToolDefinition) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: tool.name,
    applicationCategory: "Tool",
    applicationSubCategory: tool.categoryId,
    url: siteUrl(tool.seo.canonicalUrl || `/tools/${tool.slug}`),
    description: tool.seo.description,
    publisher: {
      "@type": "Organization",
      name: "AI Tool Hub",
    },
    featureList: [
      "Resize, compress, and convert images online for free",
      "All processing happens locally in your browser",
      "No uploads to external servers",
    ],
    keywords: tool.keywords,
    inLanguage: "en-US",
    isFamilyFriendly: true,
    dateCreated: tool.createdAt,
    dateModified: tool.updatedAt,
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

/**
 * BreadcrumbList schema for tool and category pages.
 */
export function BreadcrumbListSchema(items: { name: string; url: string }[]) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

/**
 * CollectionPage schema for category pages.
 */
export function CollectionPageSchema(category: ToolCategory) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: category.name,
    url: siteUrl(`/categories/${category.slug}`),
    description: category.seoDescription || category.description,
    publisher: {
      "@type": "Organization",
      name: "AI Tool Hub",
    },
    inLanguage: "en-US",
    isFamilyFriendly: true,
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
