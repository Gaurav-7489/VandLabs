import { pageMetadata } from "@/lib/seo";
import { DivisionPage } from "@/components/sections/DivisionPage";

export const metadata = pageMetadata({
  title: "VandLabs Intelligence",
  description:
    "Artificial intelligence, business intelligence, intelligent automation, data infrastructure and connected enterprise systems: how businesses operate, understand data and automate decisions.",
  path: "/intelligence",
  ownImage: true,
});

export default function IntelligencePage() {
  return <DivisionPage division="intelligence" />;
}
