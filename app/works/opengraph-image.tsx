import { renderOg, ogSize, ogContentType } from "@/lib/og";

export const alt = "VandLabs — Systems built for real businesses.";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOg({ eyebrow: "Selected work", title: "Systems built for real businesses.", sub: "Case studies from VandLabs Studio and Intelligence." });
}
