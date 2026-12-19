import { pageMetadata } from "@/lib/seo";
import { DivisionPage } from "@/components/sections/DivisionPage";

export const metadata = pageMetadata({
  title: "VandLabs Studio",
  description:
    "Digital experiences, visual branding, website development, product design and software engineering: how businesses present themselves and interact with customers.",
  path: "/studio",
  ownImage: true,
});

export default function StudioPage() {
  return <DivisionPage division="studio" />;
}
