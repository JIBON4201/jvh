import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    template: "%s | AI Tool Hub",
    default: "AI Tool Hub – Free Online Tools",
  },
  description:
    "Free online tools for image resizing, compression, and conversion. Resize images, adjust dimensions, convert formats — all processed locally in your browser.",
  authors: [{ name: "AI Tool Hub" }],
    openGraph: {
      title: "AI Tool Hub – Free Online Tools",
      description:
        "Free online tools for image resizing, compression, and conversion. Resize images, adjust dimensions, convert formats — all processed locally in your browser.",
      url: process.env.NEXT_PUBLIC_SITE_URL || "https://aitoolhub.xyz",
      siteName: "AI Tool Hub",
      type: "website",
      locale: "en_US",
    },
    twitter: {
      card: "summary",
      title: "AI Tool Hub – Free Online Tools",
      description:
        "Free online tools for image resizing, compression, and conversion. Resize images, adjust dimensions, convert formats — all processed locally in your browser.",
    },
  icons: {
    icon: [
      { url: "/favicon.ico", type: "image/x-icon" },
      { url: "/images/favicon.png", type: "image/png" },
    ],
    apple: [{ url: "/images/favicon.png" }],
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <meta
        name="google-site-verification"
        content="jDcz2afZCA0dBgzPUPlr0YdouRvecPtWhOjrhzJDi1Q"
      />
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
