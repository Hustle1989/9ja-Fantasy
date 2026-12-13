import { cn } from "@/lib/utils";

// Flowing contour lines, like the wave pattern behind the reference stat cards.
// Deterministic so server and client render the same SVG.
function wavePaths(lines: number, seed: number) {
  return Array.from({ length: lines }, (_, i) => {
    const y = 10 + i * (240 / lines);
    const a = 14 + ((i * 7 + seed) % 5) * 6;
    const shift = ((i * 13 + seed * 3) % 7) * 18;
    return `M -40 ${y.toFixed(1)} C ${80 + shift} ${(y - a).toFixed(1)}, ${200 + shift} ${(y + a * 1.6).toFixed(1)}, ${360 + shift} ${y.toFixed(1)} S ${620 - shift} ${(y - a).toFixed(1)}, 860 ${(y + a * 0.6).toFixed(1)}`;
  });
}

export function WaveBackdrop({
  className,
  lines = 16,
  seed = 1,
  opacity = 0.16,
}: {
  className?: string;
  lines?: number;
  seed?: number;
  opacity?: number;
}) {
  return (
    <svg
      viewBox="0 0 800 260"
      preserveAspectRatio="none"
      aria-hidden
      className={cn("pointer-events-none absolute inset-0 size-full text-white", className)}
    >
      <g fill="none" stroke="currentColor" strokeWidth="1.1" style={{ opacity }}>
        {wavePaths(lines, seed).map((d) => (
          <path key={d} d={d} vectorEffect="non-scaling-stroke" />
        ))}
      </g>
    </svg>
  );
}

/** Soft colour blobs (green bottom-left, orange top-right) for large hero panels. */
export function GlowBlobs({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}>
      <div className="absolute -top-24 -right-16 size-72 rounded-full bg-brand-orange/35 blur-3xl" />
      <div className="absolute -bottom-28 -left-20 size-80 rounded-full bg-brand-green/50 blur-3xl" />
    </div>
  );
}
