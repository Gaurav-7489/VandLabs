"use client";

import { usePathname } from "next/navigation";
function routeScene(path: string) {
  if (path === "/") return "cloud brand alpha=0.2";
  if (path.startsWith("/studio") || path.includes("web-design") || path.includes("visual-branding")) return "split studio alpha=0.38 x=4";
  if (path.startsWith("/intelligence") || path.includes("ai-automation") || path.includes("data-intelligence")) return "terrain intel alpha=0.42 x=4";
  if (path.startsWith("/services")) return "rings brand alpha=0.42 x=4";
  if (path.startsWith("/works")) return "mark studio alpha=0.26 x=4";
  if (path === "/contact") return "split split alpha=0.25";
  if (path === "/about") return "core brand alpha=0.35 x=4";
  return "cloud brand alpha=0.2";
}
export default function Template({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return <div className="vl-route" data-scene={routeScene(pathname)}>
    <div className="vl-route-sweep" aria-hidden="true" />
    <div className="page-enter">{children}</div>
  </div>;
}
