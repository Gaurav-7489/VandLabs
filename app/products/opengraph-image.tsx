import { renderOg, ogSize, ogContentType } from "@/lib/og";

export const alt = "VandLabs products: software of our own";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOg({ eyebrow: "Products", title: "Software of our own", sub: "Automotive Intelligence, Organizational Intelligence and Sales Buddy. Designed and built by VandLabs." });
}
