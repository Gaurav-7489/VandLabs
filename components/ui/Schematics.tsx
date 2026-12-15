/**
 * Static vector schematics. They are the poster frames shown before 3D loads, the full
 * visuals when WebGL is unavailable, and the illustrations used on small screens.
 * Each mirrors the meaning of its 3D counterpart.
 */

const stroke = "rgba(236,237,238,0.22)";
const strokeStrong = "rgba(236,237,238,0.5)";

export function CoreSchematic({ className }: { className?: string }) {
  const nodes = Array.from({ length: 28 }, (_, i) => {
    const a = (i / 28) * Math.PI * 2;
    const r = i % 2 ? 210 : 250;
    return [300 + Math.cos(a) * r, 300 + Math.sin(a) * r * 0.82, a] as const;
  });
  return (
    <svg viewBox="0 0 600 600" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="core-g" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#BAD6EF" stopOpacity="0.9" />
          <stop offset="35%" stopColor="#92BCDD" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#92BCDD" stopOpacity="0" />
        </radialGradient>
      </defs>
      {nodes.map(([x, y], i) =>
        i % 3 ? null : <line key={`l${i}`} x1={300} y1={300} x2={x} y2={y} stroke="#92BCDD" strokeOpacity="0.35" />,
      )}
      <circle cx="300" cy="300" r="120" fill="url(#core-g)" />
      <circle cx="300" cy="300" r="92" fill="none" stroke="#BAD6EF" strokeOpacity="0.6" />
      <ellipse cx="300" cy="300" rx="92" ry="30" fill="none" stroke={stroke} />
      <ellipse cx="300" cy="300" rx="30" ry="92" fill="none" stroke={stroke} />
      {nodes.map(([x, y, a], i) => (
        <rect
          key={i}
          x={x - 14}
          y={y - 8}
          width="28"
          height="16"
          fill="#131A27"
          stroke={strokeStrong}
          transform={`rotate(${(a * 180) / Math.PI + 90} ${x} ${y})`}
        />
      ))}
    </svg>
  );
}

export function ServiceSchematic({ index, className }: { index: number; className?: string }) {
  return (
    <svg viewBox="0 0 400 300" className={className} aria-hidden="true">
      <g fill="none" stroke={stroke}>
        {Array.from({ length: 11 }, (_, i) => (
          <line key={`v${i}`} x1={i * 40} y1="0" x2={i * 40} y2="300" strokeOpacity="0.35" />
        ))}
        {Array.from({ length: 8 }, (_, i) => (
          <line key={`h${i}`} x1="0" y1={i * 40} x2="400" y2={i * 40} strokeOpacity="0.35" />
        ))}
      </g>
      {index === 0 && (
        <g>
          {[60, 85, 110, 135].map((r, i) => (
            <circle key={r} cx="200" cy="150" r={r} fill="none" stroke={i === 1 ? "#92BCDD" : strokeStrong} />
          ))}
          <g transform="translate(200 150) scale(0.18) translate(-630 -552)" fill="#B4BDC9">
            <path d="M325 340H442L612 620L556 722Z" />
            <path d="M762 450H822L652 697H937L898 765H548Z" />
          </g>
        </g>
      )}
      {index === 1 && (
        <g>
          {[0, 1, 2, 3].map((i) => (
            <g key={i} transform={`translate(${110 + i * 22} ${70 - i * 14})`}>
              <rect width="150" height="110" fill={i === 0 ? "#0D111A" : "none"} stroke={i === 3 ? "#BAD6EF" : strokeStrong} />
              {i === 2 && <rect x="12" y="14" width="80" height="10" fill="rgba(180,189,201,0.35)" />}
              {i === 2 && <rect x="12" y="34" width="126" height="40" fill="rgba(180,189,201,0.18)" />}
              {i === 3 && <rect x="12" y="84" width="46" height="12" fill="#92BCDD" />}
            </g>
          ))}
        </g>
      )}
      {index === 2 && (
        <g>
          {(() => {
            const layers = [3, 5, 5, 2];
            const pts = layers.map((n, li) =>
              Array.from({ length: n }, (_, i) => [80 + li * 80, 150 + (i - (n - 1) / 2) * 44] as const),
            );
            return (
              <>
                {pts.slice(0, -1).flatMap((layer, li) =>
                  layer.flatMap(([x1, y1], i) =>
                    pts[li + 1].map(([x2, y2], j) => (
                      <line key={`${li}-${i}-${j}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#92BCDD" strokeOpacity="0.35" />
                    )),
                  ),
                )}
                {pts.flat().map(([x, y], i) => (
                  <circle key={i} cx={x} cy={y} r="7" fill="#B4BDC9" />
                ))}
                <circle cx="200" cy="128" r="4" fill="#BAD6EF" />
                <circle cx="130" cy="160" r="4" fill="#BAD6EF" />
              </>
            );
          })()}
        </g>
      )}
      {index === 3 && (
        <g>
          {Array.from({ length: 12 }, (_, i) => {
            const h = 30 + Math.abs(Math.sin(i * 0.9) * 120 + Math.cos(i * 0.4) * 40);
            return (
              <rect
                key={i}
                x={60 + i * 24}
                y={250 - h}
                width="16"
                height={h}
                fill={h > 130 ? "#BAD6EF" : h > 80 ? "#92BCDD" : "#2A3446"}
                fillOpacity={0.85}
              />
            );
          })}
          <line x1="50" y1="250" x2="350" y2="250" stroke={strokeStrong} />
        </g>
      )}
    </svg>
  );
}

export function ProcessSchematic({ step, className }: { step: number; className?: string }) {
  const cells: [number, number][] = [];
  for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) cells.push([x, y]);
  return (
    <svg viewBox="0 0 240 240" className={className} aria-hidden="true">
      {step === 0 &&
        Array.from({ length: 22 }, (_, i) => (
          <circle key={i} cx={40 + ((i * 73) % 160)} cy={40 + ((i * 47) % 160)} r="3" fill="#BAD6EF" />
        ))}
      {step === 1 &&
        cells.map(([x, y]) => (
          <rect key={`${x}${y}`} x={60 + x * 42} y={60 + y * 42} width="36" height="36" fill="none" stroke="#92BCDD" />
        ))}
      {step === 2 &&
        cells.map(([x, y]) => <rect key={`${x}${y}`} x={60 + x * 42} y={60 + y * 42} width="36" height="36" fill="#B4BDC9" fillOpacity={0.85} />)}
      {step === 3 &&
        [0, 1, 2].flatMap((gx) =>
          [0, 1, 2].flatMap((gy) =>
            cells.map(([x, y]) => (
              <rect
                key={`${gx}${gy}${x}${y}`}
                x={22 + gx * 72 + x * 18}
                y={22 + gy * 72 + y * 18}
                width="14"
                height="14"
                fill="#B4BDC9"
                fillOpacity={gx === 1 && gy === 1 ? 0.9 : 0.45}
              />
            )),
          ),
        )}
    </svg>
  );
}
