"use client";

import Link from "next/link";

interface ToolContentSectionProps {
  title: string;
  description?: string;
  children: React.ReactNode;
}

export function ToolContentSection({
  title,
  description,
  children,
}: ToolContentSectionProps) {
  return (
    <section className="border-t border-solid border-border bg-surface pt-10 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h2 className="text-sm font-semibold text-uppercase tracking-wider text-muted">
          {title}
        </h2>
        {description && (
          <p className="mt-2 text-lg text-muted leading-relaxed max-w-2xl">
            {description}
          </p>
        )}
      </div>
      <div className="mx-auto max-w-3xl">{children}</div>
    </section>
  );
}

interface OrderedListProps {
  items: string[];
}

export function OrderedList({ items }: OrderedListProps) {
  return (
    <ol className="grid gap-3 text-sm text-muted leading-relaxed list-decimal list-inside">
      {items.map((item, index) => (
        <li key={index}>{item}</li>
      ))}
    </ol>
  );
}

interface UnorderedListProps {
  items: string[];
}

export function UnorderedList({ items }: UnorderedListProps) {
  return (
    <ul className="grid md:grid-cols-2 gap-3 text-sm text-muted leading-relaxed list-disc list-inside">
      {items.map((item, index) => (
        <li key={index}>{item}</li>
      ))}
    </ul>
  );
}

interface FAQItem {
  question: string;
  answer: string;
}

interface FAQSectionProps {
  items: FAQItem[];
}

export function FAQSection({ items }: FAQSectionProps) {
  return (
    <dl className="grid gap-4 text-sm text-muted leading-relaxed">
      {items.map((item, index) => (
        <div key={index} className="flex flex-col gap-1">
          <dt className="font-semibold text-foreground">
            {item.question}
          </dt>
          <dd>{item.answer}</dd>
        </div>
      ))}
    </dl>
  );
}

interface RelatedToolsSectionProps {
  tools: { name: string; description: string; slug: string }[];
}

export function RelatedToolsSection({
  tools,
}: RelatedToolsSectionProps) {
  if (tools.length === 0) return null;

  return (
    <section className="border-t border-solid border-border bg-surface pt-10 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h2 className="text-sm font-semibold text-uppercase tracking-wider text-muted">
          Related tools
        </h2>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {tools.map((tool) => (
          <Link
            key={tool.slug}
            href={`/tools/${tool.slug}`}
            className="flex flex-col gap-3 rounded-xl border border-solid border-border bg-background p-4 hover:shadow-sm transition-shadow"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/10 text-accent text-sm font-bold">
                {tool.name.charAt(0)}
              </span>
              <h3 className="text-sm font-semibold text-foreground">{tool.name}</h3>
            </div>
            <p className="text-xs text-muted line-clamp-2">{tool.description}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
