import { divisions } from "@/lib/content";
import { renderOg, ogSize, ogContentType } from "@/lib/og";

export const alt = `${divisions.intelligence.name} — ${divisions.intelligence.line}`;
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOg({ eyebrow: "Division", title: divisions.intelligence.name, sub: divisions.intelligence.line });
}
