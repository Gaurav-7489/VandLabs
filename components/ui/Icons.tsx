import {
  BarChart3,
  BrainCircuit,
  Code2,
  Compass,
  Database,
  DraftingCompass,
  Ear,
  Eye,
  Hammer,
  LayoutTemplate,
  Monitor,
  Network,
  Palette,
  PenTool,
  Plug,
  RefreshCw,
  Rocket,
  Search,
  Shapes,
  Target,
  TrendingUp,
  Workflow,
  type LucideIcon,
} from "lucide-react";

/** One icon per idea, so lists can be scanned without reading. */
const ICONS: Record<string, LucideIcon> = {
  // disciplines
  "Digital experiences": Monitor,
  "Visual branding": Palette,
  "Website development": Code2,
  "Product design": LayoutTemplate,
  "Software engineering": Workflow,
  "Artificial intelligence": BrainCircuit,
  "Business intelligence": BarChart3,
  "Intelligent automation": RefreshCw,
  "Data infrastructure": Database,
  "Connected enterprise systems": Network,
  // process steps
  Understand: Search,
  Architect: DraftingCompass,
  Build: Hammer,
  Scale: TrendingUp,
  Listen: Ear,
  Shape: Shapes,
  Craft: PenTool,
  Grow: Rocket,
  Connect: Plug,
  Automate: RefreshCw,
  Improve: TrendingUp,
  Observe: Eye,
  Define: DraftingCompass,
  Design: PenTool,
  Engineer: Code2,
  Evolve: RefreshCw,
  // pillars
  "Business First": Target,
  "Systems Thinking": Network,
  "Built for Scale": TrendingUp,
  // services
  "Visual Branding": Palette,
  "Website Design & Development": Code2,
  "AI Engineering & Automation": BrainCircuit,
  "Data & Intelligence": BarChart3,
};

export function IdeaIcon({ name, className = "size-5" }: { name: string; className?: string }) {
  const Icon = ICONS[name] ?? Compass;
  return <Icon className={className} strokeWidth={1.5} aria-hidden />;
}

/** Icon in a ringed tile, coloured with the active accent. */
export function IconTile({ name, size = "md" }: { name: string; size?: "md" | "lg" }) {
  const box = size === "lg" ? "size-14 rounded-xl" : "size-11 rounded-lg";
  const icon = size === "lg" ? "size-6" : "size-5";
  return (
    <span className={`flex shrink-0 items-center justify-center border border-line bg-ink-2 text-accent ${box}`}>
      <IdeaIcon name={name} className={icon} />
    </span>
  );
}
