import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import { Welcome } from "@/components/layout/Welcome";
import { arrivalScript, welcomeInitScript } from "@/lib/welcome";
import { Nav } from "@/components/layout/Nav";
import { menu } from "@/components/layout/menu";
import { Footer } from "@/components/layout/Footer";
import { SmoothScroll } from "@/components/layout/SmoothScroll";
import { RevealObserver } from "@/components/layout/RevealObserver";
import { ScrollFx } from "@/components/layout/ScrollFx";
import { ScrollProgress } from "@/components/layout/ScrollProgress";
import { SectionScene } from "@/components/layout/SectionScene";
import { InkRipple } from "@/components/layout/InkRipple";
import { Consent } from "@/components/consent/Consent";
import { Toaster } from "@/components/ui/Toaster";
import { site } from "@/lib/content";
import { JsonLd, organizationLd, websiteLd } from "@/lib/seo";

// Archivo (OFL): a variable grotesque with weight and width axes, so one file gives the plain
// body face and the large, tightly set headings.
const display = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-display", display: "swap" });
// IBM Plex Mono is self-hosted from the official package: Google's subset drops the "zero"
// feature, and every mono figure uses slashed zeros. (OFL, see app/fonts/IBMPlexMono-LICENSE.txt)
// Few pages have any at the top, so it is fetched where it is used and not ahead of everything else.
const mono = localFont({
  src: [
    { path: "./fonts/IBMPlexMono-Regular-Latin1.woff2", weight: "400", style: "normal" },
    { path: "./fonts/IBMPlexMono-Medium-Latin1.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-code",
  display: "swap",
  preload: false,
  fallback: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
});

const defaultTitle = "VandLabs | AI Automation, Software & Digital Design";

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
  themeColor: "#0b0c0f",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: arrivalScript + welcomeInitScript }} />
      </head>
      <body className="bg-ink text-fg">
        <Welcome />
        <SectionScene />
        <SmoothScroll />
        <RevealObserver />
        <ScrollFx />
        <ScrollProgress />
        <InkRipple />
        <Toaster />
        <Consent />
        <Nav {...menu} />
        <main id="main" tabIndex={-1} className="outline-none">
          {/* route changes: each new page rises in (app/template.tsx) */}
          {children}
        </main>
        <Footer />
        <JsonLd data={organizationLd} />
        <JsonLd data={websiteLd} />
      </body>
    </html>
  );
}
