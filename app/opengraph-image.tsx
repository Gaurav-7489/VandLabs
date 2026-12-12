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
          color: "#141414",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <svg width="58" height="42" viewBox="300 320 660 470">
            <path fill="#141414" d="M325 340H442L612 620L556 722Z" />
            <path fill="#141414" d="M762 450H822L652 697H937L898 765H548Z" />
          </svg>
          <div style={{ fontSize: 28, letterSpacing: 10 }}>VANDLABS</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 84, lineHeight: 1, letterSpacing: -3, maxWidth: 900 }}>Building systems that think.</div>
          <div style={{ fontSize: 84, lineHeight: 1, letterSpacing: -3, color: "#8f8f8f" }}>Adapt. Engineer the future.</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, color: "#8f8f8f", letterSpacing: 4 }}>
          <div>STUDIO · INTELLIGENCE</div>
          <div style={{ color: "#ff650f" }}>vandlabs.com</div>
        </div>
      </div>
    ),
    size,
  );
}
