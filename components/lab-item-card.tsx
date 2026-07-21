"use client"

import {
  Droplet,
  FlaskConical,
  FlaskRound,
  Beaker,
  TestTube,
  Thermometer,
  RotateCcw,
  Trash2,
  Pipette,
  Wind,
  Snowflake,
  type LucideIcon,
} from "lucide-react"
import type { LabItem } from "@/lib/protocol"
import { cn } from "@/lib/utils"

const ICONS: Record<string, LucideIcon> = {
  culture: FlaskConical,
  te: Droplet,
  sds: Droplet,
  protk: Pipette,
  pc: FlaskRound,
  naoac: Droplet,
  isopropanol: Beaker,
  ethanol: Beaker,
  water: Droplet,
  centrifuge: RotateCcw,
  incubator: Thermometer,
  invert: RotateCcw,
  cuttips: Pipette,
  waste: Trash2,
  dryrack: Wind,
  freezer: Snowflake,
}

export function LabItemCard({
  item,
  active,
  disabled,
  spinning,
  onSelect,
}: {
  item: LabItem
  active: boolean
  disabled: boolean
  spinning?: boolean
  onSelect: (id: string) => void
}) {
  const Icon = ICONS[item.id] ?? TestTube
  const isReagent = item.kind === "reagent"

  return (
    <button
      type="button"
      onClick={() => onSelect(item.id)}
      disabled={disabled}
      aria-current={active ? "step" : undefined}
      className={cn(
        "group relative flex w-full items-center gap-3 rounded-xl border bg-card p-3 text-left transition-all",
        "hover:border-primary/60 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        active && "border-accent ring-2 ring-accent/50 animate-pulse-ring",
        disabled && !active && "opacity-45",
        disabled && "cursor-not-allowed",
      )}
    >
      <span
        className={cn(
          "flex size-10 shrink-0 items-center justify-center rounded-lg border",
          isReagent ? "border-border" : "border-primary/30 bg-primary/10 text-primary",
        )}
        style={isReagent ? { backgroundColor: item.color } : undefined}
      >
        <Icon className={cn("size-5", spinning && "animate-lab-spin", isReagent && "text-slate-700/70")} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium text-card-foreground">{item.name}</span>
        <span className="block truncate text-xs text-muted-foreground">{item.subtitle}</span>
      </span>
      {active && (
        <span className="absolute -right-1.5 -top-1.5 flex size-4 items-center justify-center rounded-full bg-accent text-[10px] font-bold text-accent-foreground">
          !
        </span>
      )}
    </button>
  )
}
