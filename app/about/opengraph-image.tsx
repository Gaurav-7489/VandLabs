import { renderOg, ogSize, ogContentType } from "@/lib/og";

export const alt = "VandLabs — We understand businesses before we design for them.";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOg({ eyebrow: "About", title: "We understand businesses before we design for them.", sub: "Strategy, design, engineering and intelligence, combined." });
}
