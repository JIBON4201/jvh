"use client";

import Link from "next/link";
import { Fragment } from "react";

interface BreadcrumbItem {
  label: string;
  href: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
}

export function Breadcrumbs({ items }: BreadcrumbsProps) {
  if (items.length < 2) return null;

  return (
    <nav
      className="flex items-center gap-1 text-xs text-muted"
      aria-label="Breadcrumb"
    >
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        return (
          <Fragment key={item.href}>
            {isLast ? (
              <span className="text-foreground/60" aria-current="page">
                {item.label}
              </span>
            ) : (
              <>
                <Link
                  href={item.href}
                  className="hover:text-foreground transition-colors"
                >
                  {item.label}
                </Link>
                <span aria-hidden="true">&rsaquo;</span>
              </>
            )}
          </Fragment>
        );
      })}
    </nav>
  );
}
