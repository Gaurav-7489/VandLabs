"use client";

import { useThree } from "@react-three/fiber";
import { Html } from "@react-three/drei";

/** Words at a place in a scene. They wait until the canvas is part of the page: words that come earlier can get lost. */
export function Words(props: Parameters<typeof Html>[0]) {
  const there = useThree((s) => !!s.events.connected);
  return there ? <Html zIndexRange={[20, 0]} style={{ pointerEvents: "none" }} {...props} /> : null;
}
