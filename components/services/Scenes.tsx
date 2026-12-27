"use client";

import dynamic from "next/dynamic";
import type { ComponentType, ReactNode } from "react";

/* What makes each service page its own: the scene it opens with, and the part to try. A page only fetches its own two. */

const OPENINGS: Record<string, ComponentType<{ children: ReactNode }>> = {
  "visual-branding": dynamic(() => import("./brand/BrandScene").then((m) => m.BrandScene)),
  "web-design-development": dynamic(() => import("./web/PageScene").then((m) => m.PageScene)),
  "ai-automation": dynamic(() => import("./ai/ReadScene").then((m) => m.ReadScene)),
  "data-intelligence": dynamic(() => import("./data/CountScene").then((m) => m.CountScene)),
  "custom-software": dynamic(() => import("./software/OrderScene").then((m) => m.OrderScene)),
};
const TRIES: Record<string, ComponentType> = {
  "visual-branding": dynamic(() => import("./brand/YourName").then((m) => m.YourName)),
  "web-design-development": dynamic(() => import("./web/Workbench").then((m) => m.Workbench)),
  "ai-automation": dynamic(() => import("./ai/YourTurn").then((m) => m.YourTurn)),
  "data-intelligence": dynamic(() => import("./data/Ask").then((m) => m.Ask)),
  "custom-software": dynamic(() => import("./software/Tool").then((m) => m.MoveOne)),
};

export function Opening({ of, children }: { of: string; children: ReactNode }) {
  const Scene = OPENINGS[of];
  return <Scene>{children}</Scene>;
}

export function Try({ of }: { of: string }) {
  const Part = TRIES[of];
  return <Part />;
}
