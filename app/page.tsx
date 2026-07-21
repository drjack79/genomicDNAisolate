import { Dna } from "lucide-react"
import { VirtualLab } from "@/components/virtual-lab"

export default function Page() {
  return (
    <main className="min-h-dvh bg-background">
      <header className="border-b bg-card/70 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Dna className="size-6" />
            </span>
            <div>
              <h1 className="text-lg font-semibold leading-tight text-balance">
                Isolation of Genomic DNA from <em>E. coli</em> (DH5α)
              </h1>
              <p className="text-sm text-muted-foreground">
                Interactive virtual lab — perform each step of the extraction protocol
              </p>
            </div>
          </div>
          <div className="hidden text-right text-xs text-muted-foreground sm:block">
            <p className="font-medium text-foreground">Molecular Biology · Virtual Lab</p>
            <p>Phenol–chloroform extraction method</p>
          </div>
        </div>
      </header>

      <div className="py-5">
        <VirtualLab />
      </div>
    </main>
  )
}
