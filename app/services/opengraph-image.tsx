import { renderOg, ogSize, ogContentType } from "@/lib/og";

export const alt = "VandLabs — Capabilities engineered around how your business works.";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOg({ eyebrow: "Services", title: "Capabilities engineered around how your business works.", sub: "Branding, platforms, AI automation and data intelligence." });
}
