"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export function Footer() {
  const [year, setYear] = useState<number | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setYear(new Date().getFullYear());
  }, []);

  return (
    <footer className="mt-auto border-t border-solid border-border bg-surface pt-10 pb-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 text-sm text-muted">
          <p className="leading-6">
            AI Tool Hub &copy; {year ?? ""}. All rights reserved.
          </p>
          <nav className="flex gap-6">
            <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
            <Link href="/tools" className="hover:text-foreground transition-colors">All Tools</Link>
            <Link href="/categories" className="hover:text-foreground transition-colors">Categories</Link>
            <Link href="/about" className="hover:text-foreground transition-colors">About</Link>
          </nav>
          <p className="leading-6 text-xs">
            Processed locally in your browser. Nothing is uploaded.
          </p>
        </div>
      </div>
    </footer>
  );
}
