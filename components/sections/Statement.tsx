import { WordReveal } from "@/components/ui/WordReveal";
import { ZeroGravity } from "@/components/ui/ZeroGravity";

const disciplines = ["Strategy", "Visual branding", "Website design", "Engineering", "Artificial intelligence", "Automation", "Data"];

/**
 * One sentence that says what VandLabs is (words light up as it scrolls through), then the
 * disciplines behind it in one place: floating weightless on a fabric that dents under them.
 */
export function Statement() {
  return (
    <section data-theme="indigo" aria-label="About VandLabs" className="py-14 md:py-24">
      <div className="container-x">
        <WordReveal
          lead={3}
          emphasis={["design", "engineering", "AI"]}
          className="max-w-[20ch] text-[clamp(2.2rem,5.6vw,5.5rem)] font-semibold leading-[1] tracking-[-0.05em]"
          text="Strategy, design, engineering and AI under one roof, so your brand, your website and your operations fit together."
        />

        <div className="mt-12 md:mt-16" data-reveal="clip">
          <ZeroGravity items={disciplines} className="h-[min(60svh,520px)] min-h-[380px] border border-line bg-ink-2" />
        </div>
        <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
          <p className="mono-copy plus-copy max-w-[44ch] text-mute">Seven disciplines, one fabric. Pull one and the whole system moves.</p>
          <p className="label hidden md:block">Drag a discipline. Throw it.</p>
        </div>
      </div>
    </section>
  );
}
