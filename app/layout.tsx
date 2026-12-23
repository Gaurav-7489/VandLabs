import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import { Welcome } from "@/components/layout/Welcome";
import { welcomeInitScript } from "@/lib/welcome";
import { Nav } from "@/components/layout/Nav";
import { Footer } from "@/components/layout/Footer";
import { SmoothScroll } from "@/components/layout/SmoothScroll";
import { RevealObserver } from "@/components/layout/RevealObserver";
import { ScrollFx } from "@/components/layout/ScrollFx";
import { ScrollProgress } from "@/components/layout/ScrollProgress";
import { AmbientField } from "@/components/layout/AmbientField";
import { SectionScene } from "@/components/layout/SectionScene";
import { InkRipple } from "@/components/layout/InkRipple";
import { themeInitScript } from "@/components/layout/ThemeToggle";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { Toaster } from "@/components/ui/Toaster";
import { site } from "@/lib/content";
import { JsonLd, organizationLd } from "@/lib/seo";

// Archivo (OFL): a variable grotesque with weight and width axes, so one file gives the plain
// body face and the heavy, slightly condensed uppercase headings.
const display = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-display", display: "swap" });
// IBM Plex Mono is self-hosted from the official package: Google's subset drops the "zero"
// feature, and every mono figure uses slashed zeros. (OFL, see app/fonts/IBMPlexMono-LICENSE.txt)
const mono = localFont({
  src: [
    { path: "./fonts/IBMPlexMono-Regular-Latin1.woff2", weight: "400", style: "normal" },
    { path: "./fonts/IBMPlexMono-Medium-Latin1.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-code",
  display: "swap",
  fallback: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
});

const defaultTitle = "VandLabs — Building systems that think";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: defaultTitle, template: "%s — VandLabs" },
  description: site.description,
  applicationName: "VandLabs",
  keywords: [
    "VandLabs",
    "digital studio",
    "visual branding",
    "website design and development",
    "AI engineering",
    "automation",
    "data intelligence",
    "Newark, Delaware",
  ],
  authors: [{ name: site.legalName, url: site.url }],
  creator: site.legalName,
  publisher: site.legalName,
  category: "technology",
  alternates: { canonical: site.url },
  formatDetection: { telephone: false, address: false, email: false },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
  openGraph: { type: "website", siteName: "VandLabs", locale: "en_US", url: site.url, title: defaultTitle, description: site.description },
  twitter: { card: "summary_large_image", title: defaultTitle, description: site.description },
  appleWebApp: { title: "VandLabs", statusBarStyle: "black-translucent" },
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }, { url: "/brand/mark-64.png", sizes: "64x64" }],
    apple: "/brand/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#000000",
  colorScheme: "dark light",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        {/* applies a saved day theme before first paint, so it never flashes */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script dangerouslySetInnerHTML={{ __html: welcomeInitScript }} />
      </head>
      <body className="bg-ink text-fg">
        <Welcome />
        <MotionProvider>
        <AmbientField />
        <SectionScene />
        <SmoothScroll />
        <RevealObserver />
        <ScrollFx />
        <ScrollProgress />
        <InkRipple />
        <Toaster />
        <Nav />
        <main id="main" tabIndex={-1} className="outline-none">
          {/* route changes: each new page rises in (app/template.tsx, Framer Motion) */}
          {children}
        </main>
        <Footer />
        <JsonLd data={organizationLd} />
        </MotionProvider>
      </body>
    </html>
  );
}
