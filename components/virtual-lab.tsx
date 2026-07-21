"use client"

import { useCallback, useMemo, useRef, useState } from "react"
import {
  Ban,
  CheckCircle2,
  FlaskConical,
  Info,
  Loader2,
  PartyPopper,
  RotateCcw,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { LabItemCard } from "@/components/lab-item-card"
import { ProtocolTracker } from "@/components/protocol-tracker"
import { TestTube } from "@/components/test-tube"
import { INITIAL_VISUAL, ITEMS, STEPS, getItem, type TubeVisual } from "@/lib/protocol"
import { cn } from "@/lib/utils"

type Feedback = { type: "info" | "success" | "error"; text: string } | null
type TubeAnim = "shake" | "invert" | null

const REAGENTS = ITEMS.filter((i) => i.kind === "reagent")
const EQUIPMENT = ITEMS.filter((i) => i.kind !== "reagent")

export function VirtualLab() {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [visual, setVisual] = useState<TubeVisual>(INITIAL_VISUAL)
  const [busy, setBusy] = useState(false)
  const [feedback, setFeedback] = useState<Feedback>({
    type: "info",
    text: "Welcome! Follow the protocol on the right. Select the correct reagent or instrument for each step.",
  })
  const [tubeAnim, setTubeAnim] = useState<TubeAnim>(null)
  const [dripColor, setDripColor] = useState<string | null>(null)
  const [spinningId, setSpinningId] = useState<string | null>(null)
  const [wrongId, setWrongId] = useState<string | null>(null)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])

  const finished = currentIndex >= STEPS.length
  const step = finished ? null : STEPS[currentIndex]
  const progress = Math.round((currentIndex / STEPS.length) * 100)

  const clearTimers = () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
  }

  const handleSelect = useCallback(
    (id: string) => {
      if (busy || finished || !step) return

      if (id !== step.target) {
        const item = getItem(id)
        setWrongId(id)
        setFeedback({
          type: "error",
          text: `${item.name} is not needed right now. ${step.title} — ${step.instruction}`,
        })
        setTimeout(() => setWrongId(null), 600)
        return
      }

      // Correct choice — run the action animation
      setBusy(true)
      setFeedback({ type: "info", text: `${step.title}…` })

      if (step.action === "add-reagent") {
        setDripColor(getItem(id).color)
      } else if (step.action === "invert") {
        setTubeAnim("invert")
      } else if (step.action === "centrifuge") {
        setSpinningId("centrifuge")
      }

      const t = setTimeout(() => {
        setVisual(step.visual)
        setCurrentIndex((i) => i + 1)
        setBusy(false)
        setDripColor(null)
        setTubeAnim(null)
        setSpinningId(null)
        setFeedback({ type: "success", text: step.result })
      }, step.duration)
      timers.current.push(t)
    },
    [busy, finished, step],
  )

  const reset = useCallback(() => {
    clearTimers()
    setCurrentIndex(0)
    setVisual(INITIAL_VISUAL)
    setBusy(false)
    setTubeAnim(null)
    setDripColor(null)
    setSpinningId(null)
    setWrongId(null)
    setFeedback({
      type: "info",
      text: "Protocol reset. Start again from the top by adding the overnight culture.",
    })
  }, [])

  const feedbackStyles = useMemo(
    () => ({
      info: "border-primary/30 bg-primary/5 text-foreground",
      success: "border-primary/40 bg-primary/10 text-foreground",
      error: "border-destructive/40 bg-destructive/10 text-foreground",
    }),
    [],
  )

  return (
    <div className="mx-auto grid max-w-7xl gap-4 px-4 pb-10 lg:grid-cols-[minmax(0,1fr)_320px]">
      {/* Left: workstation + bench */}
      <div className="space-y-4">
        {/* Workstation */}
        <section className="rounded-2xl border bg-card p-5 shadow-sm">
          <div className="grid gap-6 md:grid-cols-[200px_minmax(0,1fr)] md:items-center">
            {/* Tube stage */}
            <div className="relative mx-auto flex h-[300px] w-[160px] items-end justify-center">
              {/* drip */}
              {dripColor && (
                <span
                  className="animate-lab-drip absolute left-1/2 top-6 z-10 size-3 -translate-x-1/2 rounded-full"
                  style={{ backgroundColor: dripColor }}
                  aria-hidden
                />
              )}
              <TestTube visual={visual} anim={tubeAnim} className="h-[300px] w-auto drop-shadow-sm" />
              {/* stand base */}
              <span className="absolute bottom-0 h-2 w-28 rounded-full bg-muted-foreground/15 blur-[1px]" aria-hidden />
            </div>

            {/* Current step */}
            <div>
              {finished ? (
                <div className="animate-lab-rise">
                  <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                    <PartyPopper className="size-3.5" /> Protocol complete
                  </div>
                  <h2 className="text-xl font-semibold text-balance">Genomic DNA successfully isolated</h2>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                    You purified genomic DNA from <em>E. coli</em> DH5α and stored it at −20 °C. The clear solution in
                    the tube is your gDNA, ready for downstream applications like PCR, restriction digestion, or
                    sequencing.
                  </p>
                  <Button onClick={reset} className="mt-4 gap-2">
                    <RotateCcw className="size-4" /> Run again
                  </Button>
                </div>
              ) : (
                step && (
                  <div key={step.id} className="animate-lab-rise">
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-medium text-secondary-foreground">
                        Step {currentIndex + 1} / {STEPS.length}
                      </span>
                      <span className="rounded-full bg-accent/20 px-2.5 py-1 text-xs font-medium text-accent-foreground">
                        {step.phase}
                      </span>
                      {step.spec && (
                        <span className="rounded-full border px-2.5 py-1 font-mono text-xs text-muted-foreground">
                          {step.spec}
                        </span>
                      )}
                    </div>
                    <h2 className="text-lg font-semibold text-balance">{step.title}</h2>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground text-pretty">
                      {step.instruction}
                    </p>
                    <p className="mt-3 flex items-center gap-2 text-sm font-medium text-primary">
                      {busy ? (
                        <>
                          <Loader2 className="size-4 animate-spin" /> Performing action…
                        </>
                      ) : (
                        <>
                          <FlaskConical className="size-4" />
                          {getItem(step.target).kind === "reagent"
                            ? "Select the correct reagent →"
                            : "Select the correct instrument →"}
                        </>
                      )}
                    </p>
                  </div>
                )
              )}
            </div>
          </div>

          {/* Feedback bar */}
          {feedback && (
            <div
              role="status"
              className={cn(
                "mt-4 flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-sm",
                feedbackStyles[feedback.type],
              )}
            >
              {feedback.type === "success" ? (
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
              ) : feedback.type === "error" ? (
                <Ban className="mt-0.5 size-4 shrink-0 text-destructive" />
              ) : (
                <Info className="mt-0.5 size-4 shrink-0 text-primary" />
              )}
              <span className="leading-relaxed">{feedback.text}</span>
            </div>
          )}
        </section>

        {/* Bench: reagents */}
        <section className="rounded-2xl border bg-card p-5 shadow-sm">
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Reagent Shelf</h3>
          <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
            {REAGENTS.map((item) => (
              <LabItemCard
                key={item.id}
                item={item}
                active={!busy && !finished && step?.target === item.id}
                disabled={busy || finished}
                onSelect={handleSelect}
              />
            ))}
          </div>
        </section>

        {/* Bench: equipment & tools */}
        <section className="rounded-2xl border bg-card p-5 shadow-sm">
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Instruments &amp; Tools
          </h3>
          <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
            {EQUIPMENT.map((item) => (
              <LabItemCard
                key={item.id}
                item={item}
                active={!busy && !finished && step?.target === item.id}
                disabled={busy || finished}
                spinning={spinningId === item.id}
                onSelect={handleSelect}
              />
            ))}
          </div>
        </section>
      </div>

      {/* Right: protocol tracker */}
      <aside className="lg:sticky lg:top-4 lg:h-fit">
        <div className="rounded-2xl border bg-card p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Protocol</h3>
            <Button variant="ghost" size="sm" onClick={reset} className="h-7 gap-1.5 px-2 text-xs">
              <RotateCcw className="size-3.5" /> Reset
            </Button>
          </div>
          {/* progress */}
          <div className="mb-4">
            <div className="mb-1 flex items-center justify-between text-xs text-muted-foreground">
              <span>Progress</span>
              <span className="font-mono">{progress}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-secondary">
              <div
                className="h-full rounded-full bg-primary transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
          <div className="max-h-[calc(100vh-220px)] overflow-y-auto pr-1">
            <ProtocolTracker currentIndex={currentIndex} />
          </div>
        </div>
      </aside>
    </div>
  )
}
