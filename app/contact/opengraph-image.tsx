import { renderOg, ogSize, ogContentType } from "@/lib/og";

export const alt = "VandLabs — Start a conversation.";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOg({ eyebrow: "Contact", title: "Start a conversation.", sub: "Tell us what you are building. We read every enquiry ourselves." });
}
