import type { Metadata, Viewport } from "next";
import { Geist, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { Nav } from "@/components/layout/Nav";
import { Footer } from "@/components/layout/Footer";
import { SmoothScroll } from "@/components/layout/SmoothScroll";
import { RevealObserver } from "@/components/layout/RevealObserver";
import { ScrollFx } from "@/components/layout/ScrollFx";
import { ScrollProgress } from "@/components/layout/ScrollProgress";
import { Cursor } from "@/components/layout/Cursor";
import { ThemeCanvas } from "@/components/layout/ThemeCanvas";
import { site } from "@/lib/content";
import { JsonLd, organizationLd } from "@/lib/seo";

const display = Geist({ subsets: ["latin"], variable: "--font-display", display: "swap" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-code", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: "VandLabs — Building systems that think", template: "%s — VandLabs" },
  description: site.description,
  applicationName: "VandLabs",
  alternates: { canonical: site.url },
  openGraph: { type: "website", siteName: "VandLabs", url: site.url, title: "VandLabs — Building systems that think", description: site.description },
  twitter: { card: "summary_large_image" },
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }, { url: "/brand/mark-64.png", sizes: "64x64" }],
    apple: "/brand/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#060b18",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        {/* The opening animation plays once per browser session; this runs before paint so it never flashes. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(sessionStorage.getItem("vl-intro"))document.documentElement.classList.add("intro-seen");else sessionStorage.setItem("vl-intro","1")}catch(e){}`,
          }}
        />
      </head>
      <body className="bg-ink text-fg">
        <div className="spatial-light" aria-hidden />
        <SmoothScroll />
        <RevealObserver />
        <ScrollFx />
        <ThemeCanvas />
        <ScrollProgress />
        <Cursor />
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
