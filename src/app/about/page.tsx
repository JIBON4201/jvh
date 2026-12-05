import Link from "next/link";

export const metadata = {
  title: "About – Image Resizer",
  description: "Learn about Image Resizer, a free online tool for resizing images locally in your browser.",
};

export default function AboutPage() {
  return (
    <article className="flex-1 flex flex-col">
      <header className="px-4 py-6 sm:px-6 lg:px-8">
        <nav className="flex items-center gap-1 text-xs text-muted" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
          <span aria-hidden="true">&rsaquo;</span>
          <span className="text-foreground/60">About</span>
        </nav>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          About Image Resizer
        </h1>
        <p className="mt-2 text-lg text-muted leading-relaxed max-w-2xl">
          Image Resizer is a free, privacy-first online tool for resizing, compressing,
          and converting images. Everything happens locally in your browser — your images
          are never uploaded to any server.
        </p>
      </header>

      <div className="flex-1 px-4 sm:px-6 lg:px-8 pb-12">
        <section className="border-t border-solid border-border bg-surface pt-10 pb-12 px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl">
            <h2 className="text-sm font-semibold text-uppercase tracking-wider text-muted mb-6">
              How it works
            </h2>
            <ul className="grid md:grid-cols-2 gap-3 text-sm text-muted leading-relaxed list-disc list-inside">
              <li>Upload an image by dragging and dropping or clicking &ldquo;Browse files.&rdquo;</li>
              <li>Adjust dimensions, aspect ratio, output format, and quality.</li>
              <li>Click &ldquo;Resize Image&rdquo; to process locally via the HTML5 Canvas API.</li>
              <li>Preview before/after results and download the optimized image.</li>
            </ul>
          </div>
        </section>

        <section className="border-t border-solid border-border bg-surface pt-10 pb-12 px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl">
            <h2 className="text-sm font-semibold text-uppercase tracking-wider text-muted mb-6">
              Privacy
            </h2>
            <p className="text-sm text-muted leading-relaxed">
              Your images are processed entirely in your browser. No image data is sent to
              our servers or any third party. Once you close the tab, your images are gone.
              We do not use tracking or analytics on this page.
            </p>
          </div>
        </section>

        <section className="border-t border-solid border-border bg-surface pt-10 pb-12 px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl">
            <h2 className="text-sm font-semibold text-uppercase tracking-wider text-muted mb-6">
              Supported formats
            </h2>
            <ul className="grid md:grid-cols-2 gap-3 text-sm text-muted leading-relaxed list-disc list-inside">
              <li>JPG / JPEG (input and output)</li>
              <li>PNG (input and output, lossless)</li>
              <li>WebP (input and output)</li>
            </ul>
          </div>
        </section>
      </div>
    </article>
  );
}
