import { renderOg, ogSize, ogContentType } from "@/lib/og";

export const alt = "VandLabs Products — software we build and run ourselves";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOg({ eyebrow: "Products", title: "Products", sub: "Software we design, build and run ourselves." });
}
