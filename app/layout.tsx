import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import { Nav } from "@/components/layout/Nav";
import { Footer } from "@/components/layout/Footer";
import { SmoothScroll } from "@/components/layout/SmoothScroll";
import { RevealObserver } from "@/components/layout/RevealObserver";
import { ScrollFx } from "@/components/layout/ScrollFx";
import { ScrollProgress } from "@/components/layout/ScrollProgress";
import { Cursor } from "@/components/layout/Cursor";
import { ThemeCanvas } from "@/components/layout/ThemeCanvas";
import { SectionScene } from "@/components/layout/SectionScene";
import { InkRipple } from "@/components/layout/InkRipple";
import { themeInitScript } from "@/components/layout/ThemeToggle";
import { Toaster } from "@/components/ui/Toaster";
import { site } from "@/lib/content";
import { JsonLd, organizationLd } from "@/lib/seo";

const display = Geist({ subsets: ["latin"], variable: "--font-display", display: "swap" });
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
    "Wyoming",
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
  themeColor: "#060b18",
  colorScheme: "dark light",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        {/* The opening animation plays only on a visitor's first ever visit (remembered in localStorage);
            this runs before paint so returning visitors never see it flash. */}
        {/* applies a saved day theme before first paint, so it never flashes */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem("vl-intro"))document.documentElement.classList.add("intro-seen");else localStorage.setItem("vl-intro","1")}catch(e){}`,
          }}
        />
      </head>
      <body className="bg-ink text-fg">
        <div className="spatial-light" aria-hidden />
        <SectionScene />
        <SmoothScroll />
        <RevealObserver />
        <ScrollFx />
        <ThemeCanvas />
        <ScrollProgress />
        <Cursor />
        <InkRipple />
        <Toaster />
        <Nav />
        <main id="main" tabIndex={-1} className="outline-none">
          {children}
        </main>
        <Footer />
        <JsonLd data={organizationLd} />
      </body>
    </html>
  );
}
