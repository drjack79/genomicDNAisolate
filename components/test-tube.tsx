import { useId } from "react"
import type { TubeVisual } from "@/lib/protocol"

type TubeAnim = "shake" | "invert" | null

export function TestTube({
  visual,
  anim = null,
  className,
}: {
  visual: TubeVisual
  anim?: TubeAnim
  className?: string
}) {
  const clipId = useId()

  // Inner tube geometry
  const topY = 58
  const bottomY = 292
  const span = bottomY - topY
  const fill = Math.max(0, Math.min(1, visual.fill))
  const liquidTopY = bottomY - fill * span

  const animClass = anim === "shake" ? "animate-lab-shake" : anim === "invert" ? "animate-lab-invert" : ""

  return (
    <svg
      viewBox="0 0 140 340"
      className={className}
      role="img"
      aria-label={`Microcentrifuge tube containing: ${visual.label}`}
    >
      <defs>
        <clipPath id={clipId}>
          {/* inner tube shape: straight walls then conical bottom */}
          <path d="M32 58 L108 58 L108 232 L70 292 L32 232 Z" />
        </clipPath>
        <linearGradient id={`${clipId}-glass`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.65" />
          <stop offset="0.25" stopColor="#ffffff" stopOpacity="0.1" />
          <stop offset="0.75" stopColor="#93a3b0" stopOpacity="0.12" />
          <stop offset="1" stopColor="#5b6b78" stopOpacity="0.22" />
        </linearGradient>
      </defs>

      <g className={animClass} style={{ transformOrigin: "70px 40px" }}>
        {/* Cap */}
        <path
          d="M40 22 q0 -10 6 -10 h48 q6 0 6 10 v14 h-60 Z"
          fill="#cbd5e1"
          stroke="#94a3b8"
          strokeWidth="1.5"
        />
        <rect x="34" y="34" width="72" height="12" rx="3" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1.5" />
        {/* hinge nub */}
        <rect x="96" y="16" width="10" height="8" rx="2" fill="#94a3b8" />

        {/* Tube outer body */}
        <path
          d="M30 46 L110 46 L110 232 L70 300 L30 232 Z"
          fill="#f8fafc"
          stroke="#94a3b8"
          strokeWidth="2"
        />

        {/* Liquid contents (clipped to inner shape) */}
        <g clipPath={`url(#${clipId})`}>
          {visual.phases ? (
            <PhaseLiquid topY={topY} bottomY={bottomY} liquidTopY={liquidTopY} aqueous={visual.color} />
          ) : (
            fill > 0.001 && <rect x="30" y={liquidTopY} width="80" height={bottomY - liquidTopY + 8} fill={visual.color} />
          )}

          {/* meniscus */}
          {fill > 0.001 && !visual.phases && (
            <rect x="30" y={liquidTopY - 2} width="80" height="4" fill="#ffffff" opacity="0.35" />
          )}

          {/* turbid speckle */}
          {visual.turbid && fill > 0.02 && <Turbidity topY={liquidTopY} bottomY={bottomY} />}

          {/* DNA strands */}
          {visual.strands && <DnaStrands topY={liquidTopY} bottomY={bottomY} />}

          {/* cell pellet */}
          {visual.pellet && <ellipse cx="70" cy="276" rx="26" ry="12" fill="#b98a3e" opacity="0.9" />}

          {/* DNA pellet */}
          {visual.dnaPellet && (
            <>
              <ellipse cx="70" cy="278" rx="15" ry="8" fill="#f1f5f9" />
              <ellipse cx="70" cy="278" rx="15" ry="8" fill="none" stroke="#cbd5e1" strokeWidth="1" />
            </>
          )}
        </g>

        {/* Glass highlight overlay */}
        <path d="M30 46 L110 46 L110 232 L70 300 L30 232 Z" fill={`url(#${clipId}-glass)`} />
        {/* left shine */}
        <path d="M40 54 L46 54 L46 226 L40 226 Z" fill="#ffffff" opacity="0.4" />

        {/* graduation ticks */}
        {[0.75, 0.5, 0.25].map((t) => {
          const y = bottomY - t * span
          return <line key={t} x1="102" y1={y} x2="110" y2={y} stroke="#94a3b8" strokeWidth="1" />
        })}
      </g>
    </svg>
  )
}

function PhaseLiquid({
  topY,
  bottomY,
  liquidTopY,
  aqueous,
}: {
  topY: number
  bottomY: number
  liquidTopY: number
  aqueous: string
}) {
  const total = bottomY - liquidTopY
  // organic ~45% (bottom), interphase thin, aqueous rest (top)
  const organicTop = bottomY - total * 0.45
  const interfaceY = organicTop - 3
  return (
    <>
      {/* organic (bottom) */}
      <rect x="30" y={organicTop} width="80" height={bottomY - organicTop + 8} fill="#f4b8c6" />
      {/* interphase */}
      <rect x="30" y={interfaceY} width="80" height="4" fill="#fefce8" opacity="0.95" />
      {/* aqueous (top) */}
      <rect x="30" y={liquidTopY} width="80" height={interfaceY - liquidTopY} fill={aqueous} />
    </>
  )
}

function Turbidity({ topY, bottomY }: { topY: number; bottomY: number }) {
  const dots = []
  for (let i = 0; i < 26; i++) {
    const x = 34 + Math.random() * 70
    const y = topY + Math.random() * (bottomY - topY - 6)
    dots.push(<circle key={i} cx={x} cy={y} r={0.8 + Math.random() * 1.1} fill="#ffffff" opacity="0.45" />)
  }
  return <g>{dots}</g>
}

function DnaStrands({ topY, bottomY }: { topY: number; bottomY: number }) {
  const strands = []
  const h = bottomY - topY
  for (let i = 0; i < 5; i++) {
    const x = 40 + i * 13
    const y0 = topY + 8 + Math.random() * (h * 0.4)
    const d = `M${x} ${y0} q6 10 -3 20 q-8 9 4 20 q7 8 -2 18`
    strands.push(
      <path
        key={i}
        d={d}
        fill="none"
        stroke="#ffffff"
        strokeWidth={1.6}
        strokeLinecap="round"
        opacity="0.85"
      />,
    )
  }
  return <g>{strands}</g>
}
