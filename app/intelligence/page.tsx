import { pageMetadata } from "@/lib/seo";
import { DivisionPage } from "@/components/sections/DivisionPage";

export const metadata = pageMetadata({
  title: "VandLabs Automotive Intelligence",
  description:
    "Artificial intelligence, business intelligence, intelligent automation, data infrastructure and connected enterprise systems for automotive businesses: how they operate, understand data and automate decisions.",
  path: "/intelligence",
});

export default function IntelligencePage() {
  return <DivisionPage division="intelligence" />;
}
