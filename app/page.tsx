import type { Metadata } from "next";
import { HomeHero } from "@/components/sections/HomeHero";
import { clip } from "@/lib/text";
import { site } from "@/lib/content";
import { About } from "@/components/sections/About";
import { SelectedWork } from "@/components/sections/SelectedWork";
import { FieldGallery } from "@/components/sections/FieldGallery";
import { Capabilities } from "@/components/sections/Capabilities";
import { Divisions } from "@/components/sections/Divisions";
import { Methodology } from "@/components/sections/Methodology";
import { WhyVandlabs } from "@/components/sections/WhyVandlabs";
import { Testimonials } from "@/components/sections/Testimonials";
import { FinalCta } from "@/components/sections/FinalCta";

const homeDescription = clip(
  "VandLabs is a studio and AI practice. We build brand systems, websites, AI automation and data intelligence that help businesses present themselves clearly and run on better decisions.",
  160,
);

export const metadata: Metadata = {
  title: { absolute: "VandLabs — Brand, Web & AI Engineering Studio" },
  description: homeDescription,
  alternates: { canonical: "/" },
  openGraph: {
    title: "VandLabs — Building systems that think",
    description: homeDescription,
    url: site.url,
    siteName: "VandLabs",
    type: "website",
    locale: "en_US",
    images: [{ url: "/opengraph-image" }],
  },
  twitter: { card: "summary_large_image", title: "VandLabs — Building systems that think", description: homeDescription, images: ["/opengraph-image"] },
};

export default function HomePage() {
  return (
    <>
      <HomeHero />
      <About />
      <SelectedWork />
      <FieldGallery />
      <Capabilities />
      <Methodology />
      <Divisions />
      <WhyVandlabs />
      <Testimonials />
      <FinalCta />
    </>
  );
}
