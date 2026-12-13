import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import "./globals.css";
import { Nav } from "@/components/layout/Nav";
import { Footer } from "@/components/layout/Footer";
import { SmoothScroll } from "@/components/layout/SmoothScroll";
import { RevealObserver } from "@/components/layout/RevealObserver";
import { ScrollFx } from "@/components/layout/ScrollFx";
import { ScrollProgress } from "@/components/layout/ScrollProgress";
import { Cursor } from "@/components/layout/Cursor";
import { Experience } from "@/components/experience/Experience";
import { Onboarding } from "@/components/layout/Onboarding";
import { Loader } from "@/components/layout/Loader";
import { Transitions } from "@/components/layout/Transitions";
import { SoundBridge } from "@/components/layout/Sound";
import { site } from "@/lib/content";
import { JsonLd, organizationLd } from "@/lib/seo";

const display = Geist({ subsets: ["latin"], variable: "--font-display", display: "swap" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-code", display: "swap" });
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["italic"], variable: "--font-serif-face", display: "swap" });

const INTRO_SCRIPT = `(function(){var d=document.documentElement;d.classList.add('js');try{var f=/[?&]intro\\b/.test(location.search);if(f||localStorage.getItem('vl-intro')!=='seen'){d.classList.add('intro-active')}else{d.classList.add('is-loading')}}catch(e){}})();`;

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
  themeColor: "#06070a",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${mono.variable} ${serif.variable}`} suppressHydrationWarning>
      <head>
        {/* Decide before first paint whether the intro plays, so content never flashes. */}
        <script dangerouslySetInnerHTML={{ __html: INTRO_SCRIPT }} />
      </head>
      <body className="bg-ink text-fg">
        <Experience />
        <SmoothScroll />
        <SoundBridge />
        <Transitions />
        <Onboarding />
        <Loader />
        <RevealObserver />
        <ScrollFx />
        <ScrollProgress />
        <Cursor />
        <Nav />
        <div id="site">
          <main id="main" tabIndex={-1} className="outline-none">
            {children}
          </main>
          <Footer />
        </div>
        <JsonLd data={organizationLd} />
      </body>
    </html>
  );
}
