"use client";

import dynamic from "next/dynamic";

/* The scenes of the three product pages. Each page fetches only its own; the words around them come from the server. */

export const Drive = dynamic(() => import("./automotive/scenes").then((m) => m.Drive));
export const Ageing = dynamic(() => import("./automotive/scenes").then((m) => m.Ageing));
export const Building = dynamic(() => import("./automotive/scenes").then((m) => m.Building));

export const SheetScene = dynamic(() => import("./organizational/scenes").then((m) => m.SheetScene));
export const Decision = dynamic(() => import("./organizational/scenes").then((m) => m.Decision));
export const TryIt = dynamic(() => import("./organizational/scenes").then((m) => m.TryIt));
export const Board = dynamic(() => import("./organizational/scenes").then((m) => m.Board));

export const CallScene = dynamic(() => import("./sales-buddy/scenes").then((m) => m.CallScene));
export const Dial = dynamic(() => import("./sales-buddy/scenes").then((m) => m.Dial));
