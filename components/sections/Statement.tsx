import { WordReveal } from "@/components/ui/WordReveal";

/** One sentence that says what VandLabs is. Words light up as it scrolls through. */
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
      </div>
    </section>
  );
}
