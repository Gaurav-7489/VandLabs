import { divisions } from "@/lib/content";
import { renderOg, ogSize, ogContentType } from "@/lib/og";

export const alt = `${divisions.studio.name} — ${divisions.studio.line}`;
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOg({ eyebrow: "Division", title: divisions.studio.name, sub: divisions.studio.line });
}
