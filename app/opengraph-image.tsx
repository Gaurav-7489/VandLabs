import { renderOg, ogSize, ogContentType } from "@/lib/og";

export const alt = "VandLabs — Building systems that think. Adapt. Engineer the future.";
export const size = ogSize;
export const contentType = ogContentType;

export default function OpengraphImage() {
  return renderOg({ eyebrow: "Studio & Intelligence", title: "Building systems that think.", sub: "Innovate. Create. Solve." });
}
