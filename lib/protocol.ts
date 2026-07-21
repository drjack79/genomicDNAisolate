// Data model for the "Isolation of Genomic DNA from E. coli (DH5alpha)" virtual lab.

export type ItemKind = "reagent" | "equipment" | "tool"

export interface LabItem {
  id: string
  name: string
  /** Short subtitle, e.g. the concentration or role */
  subtitle: string
  kind: ItemKind
  /** Fill color used for the liquid / bottle preview (physical substance color) */
  color: string
}

/** Visual state of the working tube after a step is completed. */
export interface TubeVisual {
  /** 0 - 1 fraction of the tube filled with the main liquid */
  fill: number
  /** color of the main liquid */
  color: string
  /** cell pellet at the bottom */
  pellet?: boolean
  /** biphasic separation: organic (bottom) + interphase + aqueous (top) */
  phases?: boolean
  /** stringy white DNA precipitate suspended in the liquid */
  strands?: boolean
  /** compact white DNA pellet at the bottom / side */
  dnaPellet?: boolean
  /** cloudy / turbid lysate appearance */
  turbid?: boolean
  /** label printed on the tube */
  label: string
}

export type ActionKind =
  | "add-reagent"
  | "centrifuge"
  | "incubate"
  | "invert"
  | "transfer"
  | "discard"
  | "airdry"
  | "store"

export interface ProtocolStep {
  id: string
  phase: string
  title: string
  /** Full protocol instruction shown to the student */
  instruction: string
  action: ActionKind
  /** id of the LabItem the student must interact with to complete the step */
  target: string
  /** volume / setting badge, e.g. "875 µl" or "2500 g · 5 min" */
  spec?: string
  /** feedback shown after completing the step */
  result: string
  /** tube appearance AFTER this step is completed */
  visual: TubeVisual
  /** duration of the action animation in ms */
  duration: number
}

// ---- Liquid colors (physical appearance of each substance) ----
const C = {
  culture: "#c9a24a", // cloudy amber bacterial culture
  clear: "#dbeafe", // clear aqueous buffer (faint blue tint for visibility)
  lysate: "#e7dcae", // turbid tan lysate
  aqueous: "#e2f0f7",
  organic: "#f6c6d0", // phenol-chloroform (pink-ish)
  alcohol: "#eef4f7",
  dna: "#f8fafc",
  empty: "#eef2f6",
} as const

export const ITEMS: LabItem[] = [
  {
    id: "culture",
    name: "E. coli DH5α culture",
    subtitle: "Overnight culture · 2 ml",
    kind: "reagent",
    color: C.culture,
  },
  { id: "te", name: "TE Buffer", subtitle: "10 mM Tris · 1 mM EDTA", kind: "reagent", color: C.clear },
  { id: "sds", name: "SDS", subtitle: "10% (w/v)", kind: "reagent", color: C.clear },
  { id: "protk", name: "Proteinase K", subtitle: "20 mg/ml", kind: "reagent", color: C.clear },
  {
    id: "pc",
    name: "Phenol : Chloroform",
    subtitle: "25:24:1 mixture",
    kind: "reagent",
    color: C.organic,
  },
  { id: "naoac", name: "Sodium Acetate", subtitle: "5 M · pH 5.2", kind: "reagent", color: C.clear },
  { id: "isopropanol", name: "Isopropanol", subtitle: "100% · ice cold", kind: "reagent", color: C.alcohol },
  { id: "ethanol", name: "Ethanol", subtitle: "70% (v/v)", kind: "reagent", color: C.alcohol },
  { id: "water", name: "TE Buffer / dH₂O", subtitle: "Elution / storage", kind: "reagent", color: C.clear },

  { id: "centrifuge", name: "Microcentrifuge", subtitle: "Refrigerated · 4 °C", kind: "equipment", color: "" },
  { id: "incubator", name: "Incubator", subtitle: "Dry bath · 37 °C", kind: "equipment", color: "" },
  { id: "invert", name: "Mix by Inversion", subtitle: "Gentle end-over-end", kind: "tool", color: "" },
  { id: "cuttips", name: "Cut Tips + Fresh Tube", subtitle: "Wide-bore transfer", kind: "tool", color: "" },
  { id: "waste", name: "Waste / Decant", subtitle: "Discard supernatant", kind: "tool", color: "" },
  { id: "dryrack", name: "Air-dry Rack", subtitle: "Bench · 5 min", kind: "tool", color: "" },
  { id: "freezer", name: "Freezer Storage", subtitle: "−20 °C", kind: "tool", color: "" },
]

export function getItem(id: string): LabItem {
  const item = ITEMS.find((i) => i.id === id)
  if (!item) throw new Error(`Unknown lab item: ${id}`)
  return item
}

export const STEPS: ProtocolStep[] = [
  // ---- Phase 1: Harvest cells ----
  {
    id: "add-culture",
    phase: "Harvesting Cells",
    title: "Add overnight culture",
    instruction: "Transfer 2 ml of the overnight E. coli DH5α culture into a fresh microcentrifuge tube.",
    action: "add-reagent",
    target: "culture",
    spec: "2 ml",
    result: "Cloudy bacterial culture added to the tube.",
    duration: 1400,
    visual: { fill: 0.72, color: C.culture, turbid: true, label: "Culture" },
  },
  {
    id: "harvest",
    phase: "Harvesting Cells",
    title: "Harvest cells",
    instruction: "Centrifuge for 5 minutes at 2500 g to pellet the cells.",
    action: "centrifuge",
    target: "centrifuge",
    spec: "2500 g · 5 min",
    result: "Cells are pelleted at the bottom of the tube; a clear spent-medium supernatant sits above.",
    duration: 2600,
    visual: { fill: 0.72, color: "#eaf2f7", pellet: true, label: "Pellet" },
  },
  {
    id: "decant",
    phase: "Harvesting Cells",
    title: "Discard supernatant",
    instruction: "Carefully decant and discard the supernatant, keeping the cell pellet.",
    action: "discard",
    target: "waste",
    result: "Supernatant removed. Only the cell pellet remains.",
    duration: 1200,
    visual: { fill: 0.08, color: "#eaf2f7", pellet: true, label: "Pellet" },
  },

  // ---- Phase 2: Cell lysis ----
  {
    id: "add-te",
    phase: "Cell Lysis",
    title: "Resuspend in TE buffer",
    instruction: "Add 875 µl of TE buffer to the cell pellet and resuspend the cells by gentle mixing.",
    action: "add-reagent",
    target: "te",
    spec: "875 µl",
    result: "Cells resuspended into a homogeneous, slightly turbid suspension.",
    duration: 1400,
    visual: { fill: 0.55, color: C.lysate, turbid: true, label: "Cell susp." },
  },
  {
    id: "add-sds",
    phase: "Cell Lysis",
    title: "Add 10% SDS",
    instruction: "Add 100 µl of 10% SDS to lyse the cells and denature membranes.",
    action: "add-reagent",
    target: "sds",
    spec: "100 µl",
    result: "SDS added — the suspension begins to clear as cells lyse.",
    duration: 1300,
    visual: { fill: 0.62, color: "#e4e6cf", turbid: true, label: "+ SDS" },
  },
  {
    id: "add-protk",
    phase: "Cell Lysis",
    title: "Add Proteinase K",
    instruction: "Add 5 µl of Proteinase K to digest proteins.",
    action: "add-reagent",
    target: "protk",
    spec: "5 µl",
    result: "Proteinase K added to the lysate.",
    duration: 1100,
    visual: { fill: 0.63, color: "#e6e4c6", turbid: true, label: "+ Prot. K" },
  },
  {
    id: "incubate",
    phase: "Cell Lysis",
    title: "Incubate at 37 °C",
    instruction: "Mix well and incubate at 37 °C for 1 hour to allow complete lysis and protein digestion.",
    action: "incubate",
    target: "incubator",
    spec: "37 °C · 1 h",
    result: "Lysis complete — the mixture is now clearer and viscous as genomic DNA is released.",
    duration: 2800,
    visual: { fill: 0.63, color: "#dfeae0", label: "Lysate" },
  },

  // ---- Phase 3: Phenol-chloroform extraction ----
  {
    id: "add-pc-1",
    phase: "Extraction",
    title: "Add phenol : chloroform",
    instruction: "Add 1 ml of phenol-chloroform mixture to the lysate.",
    action: "add-reagent",
    target: "pc",
    spec: "1 ml",
    result: "An organic layer forms beneath the aqueous lysate.",
    duration: 1400,
    visual: { fill: 0.85, color: "#dfeae0", phases: true, label: "+ P:C" },
  },
  {
    id: "invert-1",
    phase: "Extraction",
    title: "Mix & stand",
    instruction: "Mix well by inverting, then incubate at room temperature for 5 minutes.",
    action: "invert",
    target: "invert",
    spec: "RT · 5 min",
    result: "A milky emulsion forms as proteins partition into the organic phase.",
    duration: 1800,
    visual: { fill: 0.85, color: "#e9ece4", turbid: true, label: "Emulsion" },
  },
  {
    id: "centrifuge-1",
    phase: "Extraction",
    title: "Centrifuge to separate phases",
    instruction: "Centrifuge at 10,000 rpm for 10 minutes at 4 °C.",
    action: "centrifuge",
    target: "centrifuge",
    spec: "10,000 rpm · 10 min · 4 °C",
    result: "Three layers form: upper aqueous phase (DNA), a protein interphase, and the lower organic phase.",
    duration: 2600,
    visual: { fill: 0.85, color: C.aqueous, phases: true, label: "Phases" },
  },
  {
    id: "collect-1",
    phase: "Extraction",
    title: "Collect supernatant (cut tips)",
    instruction:
      "Collect the highly viscous, jelly-like upper aqueous supernatant using cut tips and transfer it to a fresh tube.",
    action: "transfer",
    target: "cuttips",
    result: "Viscous aqueous phase containing genomic DNA transferred to a fresh tube.",
    duration: 1600,
    visual: { fill: 0.5, color: C.aqueous, label: "Aqueous" },
  },
  {
    id: "add-pc-2",
    phase: "Extraction",
    title: "Repeat: add phenol : chloroform",
    instruction: "Repeat the extraction — add 1 ml of phenol-chloroform mixture and mix by inverting.",
    action: "add-reagent",
    target: "pc",
    spec: "1 ml",
    result: "Second extraction set up to further remove residual protein.",
    duration: 1400,
    visual: { fill: 0.82, color: C.aqueous, phases: true, label: "+ P:C" },
  },
  {
    id: "centrifuge-2",
    phase: "Extraction",
    title: "Centrifuge again",
    instruction: "Centrifuge at 10,000 rpm for 10 minutes at 4 °C to separate the phases.",
    action: "centrifuge",
    target: "centrifuge",
    spec: "10,000 rpm · 10 min · 4 °C",
    result: "Phases separate again with a cleaner aqueous layer on top.",
    duration: 2600,
    visual: { fill: 0.82, color: C.aqueous, phases: true, label: "Phases" },
  },
  {
    id: "collect-2",
    phase: "Extraction",
    title: "Collect supernatant",
    instruction: "Collect the aqueous supernatant with cut tips into a fresh tube.",
    action: "transfer",
    target: "cuttips",
    result: "Clean aqueous phase containing purified genomic DNA collected in a fresh tube.",
    duration: 1600,
    visual: { fill: 0.5, color: C.aqueous, label: "Aqueous" },
  },

  // ---- Phase 4: Precipitation ----
  {
    id: "add-naoac",
    phase: "DNA Precipitation",
    title: "Add sodium acetate",
    instruction: "Add 100 µl of 5 M sodium acetate and mix gently.",
    action: "add-reagent",
    target: "naoac",
    spec: "100 µl",
    result: "Salt added to neutralize DNA charge and aid precipitation.",
    duration: 1300,
    visual: { fill: 0.55, color: C.aqueous, label: "+ NaOAc" },
  },
  {
    id: "add-isopropanol",
    phase: "DNA Precipitation",
    title: "Add isopropanol",
    instruction: "Add 2 ml of isopropanol and mix gently by inversion until white strands of DNA precipitate out.",
    action: "add-reagent",
    target: "isopropanol",
    spec: "2 ml",
    result: "White, stringy strands of genomic DNA precipitate out of solution.",
    duration: 2000,
    visual: { fill: 0.9, color: "#eaf1f5", strands: true, label: "DNA strands" },
  },
  {
    id: "centrifuge-3",
    phase: "DNA Precipitation",
    title: "Pellet the DNA",
    instruction: "Centrifuge at 5000 rpm for 10 minutes to pellet the precipitated DNA.",
    action: "centrifuge",
    target: "centrifuge",
    spec: "5000 rpm · 10 min",
    result: "DNA collects as a compact white pellet at the bottom of the tube.",
    duration: 2600,
    visual: { fill: 0.9, color: "#eef4f7", dnaPellet: true, label: "DNA pellet" },
  },

  // ---- Phase 5: Wash & resuspend ----
  {
    id: "wash-ethanol",
    phase: "Wash & Resuspend",
    title: "Wash with 70% ethanol",
    instruction: "Remove the supernatant and add 1 ml of 70% ethanol to wash the DNA pellet.",
    action: "add-reagent",
    target: "ethanol",
    spec: "1 ml",
    result: "Supernatant removed and the pellet washed with 70% ethanol to remove salts.",
    duration: 1500,
    visual: { fill: 0.72, color: C.alcohol, dnaPellet: true, label: "EtOH wash" },
  },
  {
    id: "centrifuge-4",
    phase: "Wash & Resuspend",
    title: "Centrifuge the wash",
    instruction: "Centrifuge at 5000 rpm for 10 minutes.",
    action: "centrifuge",
    target: "centrifuge",
    spec: "5000 rpm · 10 min",
    result: "DNA pellet is re-compacted at the bottom of the tube.",
    duration: 2600,
    visual: { fill: 0.72, color: C.alcohol, dnaPellet: true, label: "DNA pellet" },
  },
  {
    id: "air-dry",
    phase: "Wash & Resuspend",
    title: "Air-dry the pellet",
    instruction: "Remove the ethanol and air-dry the pellet for 5 minutes to evaporate residual alcohol.",
    action: "airdry",
    target: "dryrack",
    spec: "5 min",
    result: "Ethanol removed; the DNA pellet is dry and ready for elution.",
    duration: 2000,
    visual: { fill: 0.05, color: C.empty, dnaPellet: true, label: "Dry pellet" },
  },
  {
    id: "elute",
    phase: "Wash & Resuspend",
    title: "Dissolve the DNA",
    instruction: "Add 200 µl of TE buffer or distilled water to dissolve the genomic DNA.",
    action: "add-reagent",
    target: "water",
    spec: "200 µl",
    result: "The purified genomic DNA dissolves into a clear solution.",
    duration: 1600,
    visual: { fill: 0.35, color: "#e8f3f8", label: "gDNA" },
  },
  {
    id: "store",
    phase: "Wash & Resuspend",
    title: "Store the DNA",
    instruction: "Store the genomic DNA sample at −20 °C for further experiments.",
    action: "store",
    target: "freezer",
    result: "Genomic DNA isolated and stored. Protocol complete!",
    duration: 1600,
    visual: { fill: 0.35, color: "#e8f3f8", label: "gDNA −20°C" },
  },
]

export const INITIAL_VISUAL: TubeVisual = { fill: 0, color: C.empty, label: "Empty" }

export const PHASES = [
  "Harvesting Cells",
  "Cell Lysis",
  "Extraction",
  "DNA Precipitation",
  "Wash & Resuspend",
]
