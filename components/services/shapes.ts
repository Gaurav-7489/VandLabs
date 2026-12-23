import type { Shape } from "@/components/visual/MorphField";

/** How each service is drawn wherever it is shown (components/visual/MorphField.tsx). */
export const SERVICE_SHAPE: Record<string, { shape: Shape; label: string }> = {
  "visual-branding": { shape: "mark", label: "Loose points resolving into the VandLabs mark" },
  "web-design-development": { shape: "frames", label: "One page layout assembling at desktop, tablet and phone size" },
  "custom-software": { shape: "modules", label: "Separate modules docking into one system, with work passing between them" },
  "ai-automation": { shape: "agents", label: "Requests entering a network and leaving it as an orderly sequence" },
  "data-intelligence": { shape: "order", label: "Scattered records settling into a readable series" },
};
