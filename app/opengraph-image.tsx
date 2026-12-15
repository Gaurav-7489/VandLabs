import { ImageResponse } from "next/og";

export const alt = "VandLabs — Building systems that think. Adapt. Engineer the future.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "#f4f2ed",
          color: "#07111F",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <svg width="58" height="42" viewBox="300 320 660 470">
            <path fill="#07111F" d="M325 340H442L612 620L556 722Z" />
            <path fill="#07111F" d="M762 450H822L652 697H937L898 765H548Z" />
          </svg>
          <div style={{ fontSize: 28, letterSpacing: 10 }}>VANDLABS</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 84, lineHeight: 1, letterSpacing: -3, maxWidth: 900 }}>Building systems that think.</div>
          <div style={{ fontSize: 84, lineHeight: 1, letterSpacing: -3, color: "#778397" }}>Adapt. Engineer the future.</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, color: "#778397", letterSpacing: 4 }}>
          <div>STUDIO · INTELLIGENCE</div>
          <div style={{ color: "#4B9DFF" }}>vandlabs.com</div>
        </div>
      </div>
    ),
    size,
  );
}
