/**
 * VandLabs colour palette: the single source for SVG, canvas and 3D colours. CSS uses the same
 * values through the tokens in app/globals.css (@theme). Change a colour here and in globals.css
 * together.
 */
export const palette = {
  /** main background */
  bg: "#070710",
  /** secondary surfaces: stage panels, cards, menus */
  surface: "#0D111A",
  /** lifted surface, used for 3D faces and raised tiles */
  surface2: "#131A27",
  /** deeper slate for recessed 3D parts */
  surface3: "#1A2332",
  slate: "#2A3446",
  /** main headings */
  fg: "#ECEDEE",
  /** body text */
  body: "#B4BDC9",
  /** secondary labels */
  label: "#8290A0",
  /** primary accent: active navigation, links, button details, connections */
  accent: "#92BCDD",
  /** bright highlights: signals, selected nodes, interaction feedback */
  highlight: "#BAD6EF",
  /** borders */
  line: "rgba(186, 214, 239, 0.15)",
} as const;
