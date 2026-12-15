/**
 * Line illustrations for the two products. They explain each product at a glance:
 * Studio = a website and brand system being designed; Automotive Intelligence = a vehicle
 * feeding live data into a dashboard. Animations are CSS-only and stop with reduced motion.
 */

const stroke = "rgba(203, 211, 223,0.55)";
const faint = "rgba(203, 211, 223,0.18)";

export function StudioArt({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 250" className={className} role="img" aria-label="A website layout with a logo, colour palette and pen tool">
      <style>{`
        .sa-pen{stroke-dasharray:320;stroke-dashoffset:320;animation:sa-draw 3.6s cubic-bezier(.65,0,.35,1) infinite}
        .sa-sw{transform-box:fill-box;transform-origin:center;animation:sa-pop 3.6s ease-in-out infinite}
        .sa-sw:nth-of-type(2){animation-delay:.15s}.sa-sw:nth-of-type(3){animation-delay:.3s}
        @keyframes sa-draw{0%{stroke-dashoffset:320}55%,100%{stroke-dashoffset:0}}
        @keyframes sa-pop{0%,60%,100%{transform:scale(1)}70%{transform:scale(1.15)}}
        @media (prefers-reduced-motion:reduce){.sa-pen,.sa-sw{animation:none;stroke-dashoffset:0}}
      `}</style>
      {/* browser window */}
      <rect x="20" y="16" width="300" height="200" rx="10" fill="#0B1728" stroke={faint} />
      <line x1="20" y1="40" x2="320" y2="40" stroke={faint} />
      <circle cx="36" cy="28" r="3.5" fill={faint} />
      <circle cx="48" cy="28" r="3.5" fill={faint} />
      <circle cx="60" cy="28" r="3.5" fill={faint} />
      {/* nav + logo */}
      <g transform="translate(38 54) scale(0.035)" fill="var(--accent)">
        <path d="M25 20H142L312 300L256 402Z" />
        <path d="M462 130H522L352 377H637L598 445H248Z" />
      </g>
      <rect x="230" y="56" width="22" height="4" rx="2" fill={faint} />
      <rect x="260" y="56" width="22" height="4" rx="2" fill={faint} />
      <rect x="290" y="54" width="18" height="8" rx="4" fill="var(--accent)" />
      {/* headline */}
      <rect x="38" y="86" width="150" height="12" rx="3" fill={stroke} />
      <rect x="38" y="104" width="110" height="12" rx="3" fill={stroke} />
      <rect x="38" y="126" width="130" height="5" rx="2" fill={faint} />
      <rect x="38" y="136" width="100" height="5" rx="2" fill={faint} />
      <rect x="38" y="152" width="54" height="16" rx="8" fill="var(--accent)" />
      {/* image block */}
      <rect x="206" y="80" width="98" height="96" rx="6" fill="#11141b" stroke={faint} />
      <circle cx="276" cy="104" r="9" fill="var(--accent)" opacity="0.8" />
      <path d="M210 172 L240 132 L262 156 L276 142 L300 172 Z" fill={faint} />
      {/* cards row */}
      <rect x="38" y="184" width="80" height="18" rx="4" fill={faint} opacity="0.6" />
      <rect x="126" y="184" width="80" height="18" rx="4" fill={faint} opacity="0.6" />
      <rect x="214" y="184" width="90" height="18" rx="4" fill={faint} opacity="0.6" />
      {/* palette */}
      <rect className="sa-sw" x="338" y="40" width="40" height="40" rx="8" fill="var(--accent)" />
      <rect className="sa-sw" x="338" y="88" width="40" height="40" rx="8" fill="#FFFFFF" />
      <rect className="sa-sw" x="338" y="136" width="40" height="40" rx="8" fill="#2a2f3a" />
      {/* pen curve with anchors */}
      <path className="sa-pen" d="M40 236 C 120 196, 180 250, 250 222 S 350 190, 380 214" fill="none" stroke="var(--accent)" strokeWidth="2" />
      <circle cx="40" cy="236" r="4" fill="#0B1728" stroke="var(--accent)" strokeWidth="1.5" />
      <circle cx="250" cy="222" r="4" fill="#0B1728" stroke="var(--accent)" strokeWidth="1.5" />
      <circle cx="380" cy="214" r="4" fill="#0B1728" stroke="var(--accent)" strokeWidth="1.5" />
    </svg>
  );
}

export function IntelArt({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 250" className={className} role="img" aria-label="A vehicle sending live data to a dashboard with a gauge and a chart">
      <style>{`
        .ia-flow{stroke-dasharray:4 8;animation:ia-flow 1.2s linear infinite}
        .ia-line{stroke-dasharray:300;stroke-dashoffset:300;animation:ia-line 4s cubic-bezier(.65,0,.35,1) infinite}
        .ia-needle{transform-origin:300px 112px;animation:ia-needle 4s cubic-bezier(.65,0,.35,1) infinite}
        .ia-node{animation:ia-blink 2s ease-in-out infinite}
        .ia-node:nth-of-type(2){animation-delay:.4s}.ia-node:nth-of-type(3){animation-delay:.8s}
        @keyframes ia-flow{to{stroke-dashoffset:-24}}
        @keyframes ia-line{0%{stroke-dashoffset:300}50%,100%{stroke-dashoffset:0}}
        @keyframes ia-needle{0%{transform:rotate(-70deg)}50%{transform:rotate(35deg)}75%{transform:rotate(20deg)}100%{transform:rotate(-70deg)}}
        @keyframes ia-blink{0%,100%{opacity:.35}50%{opacity:1}}
        @media (prefers-reduced-motion:reduce){.ia-flow,.ia-line,.ia-needle,.ia-node{animation:none;stroke-dashoffset:0}}
      `}</style>
      {/* car, side view */}
      <g transform="translate(14 120)">
        <path
          d="M8 62 L8 48 Q8 42 16 40 L44 34 L70 14 Q76 10 86 10 L132 10 Q142 10 150 18 L170 34 L196 38 Q206 40 206 50 L206 62 Z"
          fill="#0B1728"
          stroke={stroke}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path d="M76 18 L100 18 L100 34 L56 34 Z M108 18 L134 18 Q140 18 146 24 L156 34 L108 34 Z" fill={faint} />
        <circle cx="52" cy="62" r="15" fill="#0B1728" stroke={stroke} strokeWidth="1.5" />
        <circle cx="52" cy="62" r="5" fill={stroke} />
        <circle cx="166" cy="62" r="15" fill="#0B1728" stroke={stroke} strokeWidth="1.5" />
        <circle cx="166" cy="62" r="5" fill={stroke} />
        <rect x="196" y="42" width="8" height="5" rx="2" fill="var(--accent)" />
        <line x1="-6" y1="78" x2="226" y2="78" stroke={faint} />
      </g>
      {/* data flowing from car to dashboard */}
      <path className="ia-flow" d="M120 128 C 140 80, 200 70, 236 70" fill="none" stroke="var(--accent)" strokeWidth="1.5" />
      <path className="ia-flow" d="M200 150 C 230 150, 236 190, 250 196" fill="none" stroke="var(--accent)" strokeWidth="1.5" />
      {/* dashboard panel */}
      <rect x="236" y="20" width="150" height="212" rx="10" fill="#0B1728" stroke={faint} />
      {/* gauge */}
      <path d="M262 112 A 38 38 0 0 1 338 112" fill="none" stroke={faint} strokeWidth="6" strokeLinecap="round" />
      <path d="M262 112 A 38 38 0 0 1 320 80" fill="none" stroke="var(--accent)" strokeWidth="6" strokeLinecap="round" />
      <g className="ia-needle">
        <line x1="300" y1="112" x2="300" y2="82" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
      </g>
      <circle cx="300" cy="112" r="4" fill="#FFFFFF" />
      <rect x="252" y="34" width="50" height="5" rx="2" fill={stroke} />
      <rect x="252" y="44" width="34" height="4" rx="2" fill={faint} />
      {/* chart */}
      <line x1="252" y1="208" x2="372" y2="208" stroke={faint} />
      <polyline className="ia-line" points="252,198 270,186 288,192 306,170 324,176 342,154 360,160 372,140" fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinejoin="round" />
      {/* status nodes */}
      <circle className="ia-node" cx="356" cy="40" r="4" fill="var(--accent)" />
      <circle className="ia-node" cx="368" cy="40" r="4" fill="var(--accent)" />
      <circle className="ia-node" cx="344" cy="40" r="4" fill="var(--accent)" />
      <rect x="252" y="128" width="40" height="4" rx="2" fill={faint} />
      <rect x="308" y="128" width="60" height="4" rx="2" fill={faint} />
    </svg>
  );
}
