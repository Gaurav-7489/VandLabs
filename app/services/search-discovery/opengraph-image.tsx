import { discovery } from "@/lib/content";
import { renderOg, ogSize, ogContentType } from "@/lib/og";

export const alt = "VandLabs — Search and Discovery";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOg({ eyebrow: "Capability", index: discovery.index, title: discovery.title, sub: "Search, AI answers, social and conversion" });
}
