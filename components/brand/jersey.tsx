import type { Kit } from "@/lib/demo/data";
import { cn } from "@/lib/utils";

// A plain shirt in a club's colours. Stands in for player photos, which need a licence.
const BODY = "M30 18 L40 11 Q50 19 60 11 L70 18 L70 91 Q50 95 30 91 Z";
const LEFT_SLEEVE = "M30 18 L11 29 L19 46 L30 40 Z";
const RIGHT_SLEEVE = "M70 18 L89 29 L81 46 L70 40 Z";

export function Jersey({ kit, className, number }: { kit: Kit; className?: string; number?: number }) {
  const outline = "rgb(0 0 0 / 0.28)";
  return (
    <svg viewBox="0 0 100 100" aria-hidden className={cn("drop-shadow-[0_6px_10px_rgb(0_0_0/0.35)]", className)}>
      <path d={BODY} fill={kit.body} stroke={outline} strokeWidth="1" />
      {kit.stripes &&
        [32, 44, 56].map((x) => <rect key={x} x={x} y={20} width={6} height={72} fill={kit.stripes} />)}
      <path d={LEFT_SLEEVE} fill={kit.sleeves} stroke={outline} strokeWidth="1" />
      <path d={RIGHT_SLEEVE} fill={kit.sleeves} stroke={outline} strokeWidth="1" />
      {/* cuffs and collar */}
      <path d="M11 29 L19 46" stroke={kit.trim} strokeWidth="3" />
      <path d="M89 29 L81 46" stroke={kit.trim} strokeWidth="3" />
      <path d="M40 11 Q50 19 60 11" fill="none" stroke={kit.trim} strokeWidth="3" strokeLinecap="round" />
      {/* soft shading on the right half */}
      <path d="M50 17 Q56 16 60 11 L70 18 L70 91 Q60 93.5 50 94 Z" fill="black" opacity="0.08" />
      {number !== undefined && (
        <text
          x="50"
          y="62"
          textAnchor="middle"
          fontSize="22"
          fontWeight="800"
          fill={kit.trim}
          style={{ fontFamily: "var(--font-display)" }}
        >
          {number}
        </text>
      )}
    </svg>
  );
}
