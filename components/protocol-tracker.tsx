"use client"

import { Check } from "lucide-react"
import { PHASES, STEPS } from "@/lib/protocol"
import { cn } from "@/lib/utils"

export function ProtocolTracker({ currentIndex }: { currentIndex: number }) {
  return (
    <ol className="space-y-5">
      {PHASES.map((phase) => {
        const phaseSteps = STEPS.map((s, i) => ({ step: s, index: i })).filter(({ step }) => step.phase === phase)
        const allDone = phaseSteps.every(({ index }) => index < currentIndex)
        return (
          <li key={phase}>
            <div className="mb-2 flex items-center gap-2">
              <span
                className={cn(
                  "text-xs font-semibold uppercase tracking-wider",
                  allDone ? "text-primary" : "text-muted-foreground",
                )}
              >
                {phase}
              </span>
              <span className="h-px flex-1 bg-border" />
            </div>
            <ul className="space-y-1.5">
              {phaseSteps.map(({ step, index }) => {
                const done = index < currentIndex
                const current = index === currentIndex
                return (
                  <li
                    key={step.id}
                    className={cn(
                      "flex items-start gap-2.5 rounded-lg px-2 py-1.5 text-sm transition-colors",
                      current && "bg-accent/15",
                    )}
                  >
                    <span
                      className={cn(
                        "mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border text-[10px]",
                        done && "border-primary bg-primary text-primary-foreground",
                        current && "border-accent bg-accent text-accent-foreground",
                        !done && !current && "border-muted-foreground/40 text-muted-foreground",
                      )}
                    >
                      {done ? <Check className="size-2.5" /> : ""}
                    </span>
                    <span
                      className={cn(
                        "leading-snug",
                        done && "text-muted-foreground line-through",
                        current && "font-medium text-foreground",
                        !done && !current && "text-muted-foreground",
                      )}
                    >
                      {step.title}
                    </span>
                  </li>
                )
              })}
            </ul>
          </li>
        )
      })}
    </ol>
  )
}
