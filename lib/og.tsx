import { ImageResponse } from "next/og";
/* the site's palette: true black, white type, grey, one signal red */
const palette = { paper: "#000000", ink: "#ffffff", mute: "#b3b3b3", accent: "#f63131" };

export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";

/**
 * Link-preview image in the site's style: black ground, white type, one red mark. Every page
 * gets its own (title and section), generated at build time.
 */
export function renderOg({ eyebrow, title, sub, index }: { eyebrow: string; title: string; sub?: string; index?: string }) {
  const long = title.length > 34;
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
          background: palette.paper,
          color: palette.ink,
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <svg width="58" height="42" viewBox="300 320 660 470">
              <path fill={palette.ink} d="M325 340H442L612 620L556 722Z" />
              <path fill={palette.ink} d="M762 450H822L652 697H937L898 765H548Z" />
            </svg>
            <div style={{ fontSize: 28, letterSpacing: 10 }}>VANDLABS</div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 22, letterSpacing: 4, color: palette.mute }}>
            <div style={{ width: 14, height: 14, background: palette.accent }} />
            {eyebrow.toUpperCase()}
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", borderTop: `2px solid ${palette.accent}`, paddingTop: 28 }}>
          {index ? <div style={{ fontSize: 26, color: palette.mute, letterSpacing: 2, marginBottom: 18 }}>{index}</div> : null}
          <div style={{ fontSize: long ? 66 : 84, lineHeight: 0.98, letterSpacing: -1, maxWidth: 1040, fontWeight: 800, textTransform: "uppercase" }}>{title}</div>
          {sub ? <div style={{ fontSize: 30, lineHeight: 1.3, color: palette.mute, marginTop: 24, maxWidth: 940 }}>{sub}</div> : null}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, color: palette.mute, letterSpacing: 4 }}>
          <div>STUDIO · INTELLIGENCE</div>
          <div style={{ color: palette.ink }}>vandlabs.com</div>
        </div>
      </div>
    ),
    ogSize,
  );
}
