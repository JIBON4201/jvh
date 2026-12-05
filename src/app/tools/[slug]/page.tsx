import { Metadata } from "next";
import { notFound } from "next/navigation";
import { toolRepository } from "@/core/repositories/tool-repository";
import { getToolMetadata } from "@/core/metadata/tool-metadata";
import { LazyTool } from "@/components/shared/lazy-tool";
import { WebApplicationSchema, BreadcrumbListSchema } from "@/lib/seo/schema";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { RelatedTools } from "@/components/directory/related-tools";
import {
  ToolContentSection,
  OrderedList,
  UnorderedList,
  FAQSection,
} from "@/components/shared/tool-content-section";
import { siteUrl } from "@/core/lib/site";

export const dynamic = "force-dynamic";

interface ToolPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ToolPageProps): Promise<Metadata> {
  const resolvedParams = await params;
  const tool = await toolRepository.getBySlug(resolvedParams.slug);
  if (!tool) {
    return { title: "Tool Not Found" };
  }
  return getToolMetadata(tool);
}

const HOW_TO_RESIZE_STEPS = [
  "Upload a JPG, JPEG, PNG or WebP image by dragging it onto the drop zone or clicking “Browse files.”",
  "Choose your resize mode: enter custom pixel dimensions, resize by percentage, or pick a preset such as Instagram Square or YouTube Thumbnail.",
  "Lock the aspect ratio so changing one dimension calculates the other automatically.",
  "Select an output format and adjust the quality slider (JPG/WebP only; PNG is lossless).",
  "Click “Resize Image,” review the before/after comparison, then download the optimized image.",
];

const RESIZER_FEATURES = [
  "Client-side processing — nothing leaves your browser",
  "Drag-and-drop upload with file type and size validation",
  "Custom dimensions, percentage scaling, and aspect ratio lock",
  "Presets for Instagram, Facebook, YouTube, Pinterest, HD and Full HD",
  "Output format conversion: JPG, PNG, WebP, or original format",
  "Quality slider for lossy formats (1%–100%, default 85%)",
  "Before/after preview with original vs. new dimensions and file size",
  "Single-image and batch resizing with individual and ZIP downloads",
];

const SUPPORTED_FORMATS = [
  { name: "JPG / JPEG", details: "Input and output. Lossy compression with quality control." },
  { name: "PNG", details: "Input and output. Lossless format; transparency is preserved." },
  { name: "WebP", details: "Input and output. Modern format with good compression and quality." },
];

const RESIZER_FAQS = [
  {
    question: "Is my image uploaded anywhere?",
    answer:
      "No. All processing happens locally in your browser using the HTML5 Canvas API. Your image data never leaves your device.",
  },
  {
    question: "Which formats are supported?",
    answer: "JPG, JPEG, PNG and WebP for both input and output.",
  },
  {
    question: "Does PNG support quality compression?",
    answer:
      "PNG is lossless, so the quality slider does not reduce PNG file size. Use JPG or WebP for quality-based compression.",
  },
  {
    question: "Is there a file size limit?",
    answer: "Up to 10 MB per image and 4000 px per dimension (max 16 MP total).",
  },
  {
    question: "Can I resize multiple images at once?",
    answer:
      "Yes. Upload multiple images, apply the same resize settings to all of them, and download individually or as a ZIP file.",
  },
];

export default async function ToolPage({
  params,
}: ToolPageProps) {
  const resolvedParams = await params;
  const tool = await toolRepository.getBySlug(resolvedParams.slug);

  if (!tool) {
    notFound();
  }

  const relatedToolsResponse = await toolRepository.getByCategory(
    tool.categoryId,
    { limit: 3 }
  );
  const relatedTools = relatedToolsResponse.results.filter(
    (t) => t.slug !== tool.slug
  );

  const canonicalUrl = tool.seo.canonicalUrl || `/tools/${tool.slug}`;
  const breadcrumbItems = [
    { name: "Home", url: siteUrl("/") },
    { name: "All Tools", url: siteUrl("/tools") },
    { name: tool.name, url: siteUrl(canonicalUrl) },
  ];

  return (
    <article className="flex-1 flex flex-col">
      {BreadcrumbListSchema(breadcrumbItems)}
      {WebApplicationSchema(tool)}

      <header className="px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <nav className="flex items-center gap-1 text-xs text-muted" aria-label="Breadcrumb">
              <Breadcrumbs items={[
                { label: "Home", href: siteUrl("/") },
                { label: "All Tools", href: siteUrl("/tools") },
                { label: tool.name, href: siteUrl(canonicalUrl) },
              ]} />
            </nav>
            <div>
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/10 text-accent text-sm font-bold mr-3">
                {tool.icon.label ?? tool.name.charAt(0)}
              </span>
              <h1 className="text-2xl font-bold tracking-tight text-foreground">
                {tool.name}
              </h1>
            </div>
          </div>
        </div>
        <p className="text-lg text-muted leading-relaxed max-w-2xl">
          {tool.description}
        </p>
        <p className="mt-4 text-xs text-muted bg-surface rounded-md border border-solid border-border px-4 py-3">
          Your data is processed locally in your browser. Nothing is uploaded
          to our servers.
        </p>
      </header>

      <div className="flex-1 px-4 sm:px-6 lg:px-8 pb-12">
        <LazyTool tool={tool} />
      </div>

      {tool.slug === "image-resizer" && (
        <>
          <ToolContentSection
            title="How to Resize an Image"
            description={
              "Follow these steps to resize your image using the Image Resizer tool."
            }
          >
            <OrderedList items={HOW_TO_RESIZE_STEPS} />
          </ToolContentSection>

          <ToolContentSection
            title="Image Resizer Features"
            description={
              "Everything you need to resize, compress and convert images online for free."
            }
          >
            <UnorderedList items={RESIZER_FEATURES} />
          </ToolContentSection>

          <ToolContentSection
            title="Supported Image Formats"
            description={
              "The Image Resizer supports the most common web image formats for both input and output."
            }
          >
            <div className="grid md:grid-cols-3 gap-4">
              {SUPPORTED_FORMATS.map((format, index) => (
                <div key={index} className="rounded-lg border border-solid border-border bg-background p-4">
                  <h4 className="text-sm font-semibold text-foreground">
                    {format.name}
                  </h4>
                  <p className="text-xs text-muted mt-1">{format.details}</p>
                </div>
              ))}
            </div>
          </ToolContentSection>

          <ToolContentSection
            title="Frequently Asked Questions"
            description={
              "Common questions about using the Image Resizer tool."
            }
          >
            <FAQSection items={RESIZER_FAQS} />
          </ToolContentSection>
        </>
      )}

      <RelatedTools tools={relatedTools} />
    </article>
  );
}
