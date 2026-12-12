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
          background: "radial-gradient(circle at 78% 45%, #12305f 0%, #0a1220 28%, #050608 60%)",
          color: "#f5f5f5",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <svg width="58" height="42" viewBox="300 320 660 470">
            <path fill="#d9dde3" d="M325 340H442L612 620L556 722Z" />
            <path fill="#d9dde3" d="M762 450H822L652 697H937L898 765H548Z" />
          </svg>
          <div style={{ fontSize: 28, letterSpacing: 10 }}>VANDLABS</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 84, lineHeight: 1, letterSpacing: -3, maxWidth: 900 }}>Building systems that think.</div>
          <div style={{ fontSize: 84, lineHeight: 1, letterSpacing: -3, color: "#9098a5" }}>Adapt. Engineer the future.</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, color: "#9098a5", letterSpacing: 4 }}>
          <div>STUDIO · INTELLIGENCE</div>
          <div style={{ color: "#54ddf5" }}>vandlabs.com</div>
        </div>
      </div>
    ),
    size,
  );
}
