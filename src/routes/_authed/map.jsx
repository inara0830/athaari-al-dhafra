import { lazy, Suspense, useMemo, useState } from "react";
import { createFileRoute, ClientOnly } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Loader2, MapPin, Plus } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { CATEGORY_COLORS } from "@/lib/atlas";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import HotspotSheetContent from "@/components/map/HotspotSheetContent";
import ReportHotspotDialog from "@/components/map/ReportHotspotDialog";
import { cn } from "@/lib/utils";

const HotspotMap = lazy(() => import("@/components/map/HotspotMap"));

export const Route = createFileRoute("/_authed/map")({
  head: () => ({ meta: [{ title: "Athari · Hotspot map" }] }),
  component: MapPage,
});

const FILTERS = [
  { key: "all", label: "All" },
  { key: "needs_cleanup", label: "Needs cleanup" },
  { key: "cleared", label: "Cleared" },
];

function MapPage() {
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState(null);
  const [reportOpen, setReportOpen] = useState(false);

  const { data: hotspots = [], isLoading, refetch } = useQuery({
    queryKey: ["hotspots"],
    queryFn: () => base44.entities.Hotspot.list({ sort: "-created_date", limit: 100 }).then((page) => page.items),
  });

  const counts = useMemo(
    () => ({
      all: hotspots.length,
      needs_cleanup: hotspots.filter((h) => h.status === "needs_cleanup").length,
      cleared: hotspots.filter((h) => h.status === "cleared").length,
    }),
    [hotspots],
  );

  const visible = useMemo(
    () => (filter === "all" ? hotspots : hotspots.filter((h) => h.status === filter)),
    [hotspots, filter],
  );

  return (
    <main className="space-y-4">
      <header className="px-1">
        <p className="text-[10.5px] font-medium uppercase tracking-[0.16em] text-muted-foreground">Al Dhafra · live map</p>
        <h1 className="mt-0.5 font-display text-[23px] font-semibold leading-tight text-ink">Litter hotspots</h1>
        <p className="mt-1 text-[12px] text-muted-foreground">
          {counts.needs_cleanup} waiting for a volunteer · {counts.cleared} cleared
        </p>
      </header>

      <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
        {FILTERS.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setFilter(item.key)}
            className={cn(
              "flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11.5px] font-medium transition-colors",
              filter === item.key
                ? "border-turquoise/30 bg-turquoise text-sand"
                : "border-border bg-card text-muted-foreground",
            )}
          >
            {item.label}
            <span className={cn("text-[10px]", filter === item.key ? "text-sand/70" : "text-muted-foreground/70")}>
              {counts[item.key]}
            </span>
          </button>
        ))}
      </div>

      <div className="relative h-[340px] overflow-hidden rounded-[26px] border border-border/70 bg-sand">
        <ClientOnly fallback={<div className="h-full w-full animate-pulse bg-sand-deep/40" />}>
          <Suspense
            fallback={
              <div className="flex h-full w-full items-center justify-center bg-sand">
                <Loader2 className="h-5 w-5 animate-spin text-turquoise" />
              </div>
            }
          >
            <HotspotMap hotspots={visible} onSelect={setSelected} />
          </Suspense>
        </ClientOnly>
        <div className="pointer-events-none absolute bottom-3 left-3 flex gap-1.5">
          <span className="flex items-center gap-1 rounded-full bg-card/95 px-2.5 py-1 text-[10px] font-medium text-ink shadow-sm">
            <span className="h-2 w-2 rounded-full bg-[#C0492F]" /> Needs cleanup
          </span>
          <span className="flex items-center gap-1 rounded-full bg-card/95 px-2.5 py-1 text-[10px] font-medium text-ink shadow-sm">
            <span className="h-2 w-2 rounded-full bg-[#2F8F6B]" /> Cleared
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={() => setReportOpen(true)}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-turquoise text-[13.5px] font-semibold text-sand transition-transform active:scale-[0.99]"
      >
        <Plus className="h-4 w-4" /> Report a hotspot · +20 pts
      </button>

      <section className="space-y-2.5">
        <div className="flex items-baseline justify-between px-1">
          <h2 className="font-display text-[16px] font-semibold text-ink">Around Al Mirfa</h2>
          <span className="text-[11px] text-muted-foreground">{visible.length} pins</span>
        </div>

        {isLoading ? (
          <div className="space-y-2">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-[68px] animate-pulse rounded-2xl bg-sand-deep/30" />
            ))}
          </div>
        ) : visible.length === 0 ? (
          <div className="card-soft px-5 py-8 text-center">
            <MapPin className="mx-auto h-5 w-5 text-muted-foreground" />
            <p className="mt-2 text-[12.5px] font-medium text-ink">No pins here yet</p>
            <p className="mt-0.5 text-[11.5px] text-muted-foreground">Report the first hotspot in this area.</p>
          </div>
        ) : (
          visible.map((spot) => (
            <button
              key={spot.id}
              type="button"
              onClick={() => setSelected(spot)}
              className="flex w-full items-center gap-3 rounded-2xl border border-border/70 bg-card px-3.5 py-3 text-left transition-colors hover:border-turquoise/30"
            >
              <span
                className={cn(
                  "h-2.5 w-2.5 shrink-0 rounded-full",
                  spot.status === "cleared" ? "bg-[#2F8F6B]" : "bg-[#C0492F]",
                )}
              />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-semibold text-ink">{spot.title}</span>
                <span className="mt-0.5 block text-[10.5px] text-muted-foreground">
                  {spot.status === "cleared" ? "Cleared" : "Needs cleanup"} · {spot.category}
                </span>
              </span>
              <span className={cn("shrink-0 rounded-full border px-2 py-0.5 text-[9.5px] font-medium", CATEGORY_COLORS[spot.category] || "border-border text-muted-foreground")}>
                {spot.status === "cleared" ? "Green" : "Red"}
              </span>
            </button>
          ))
        )}
      </section>

      <Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-t-[28px] border-none p-5 sm:max-w-md sm:rounded-[28px]">
          {selected && (
            <HotspotSheetContent
              hotspot={selected}
              onCleared={() => refetch()}
            />
          )}
        </DialogContent>
      </Dialog>

      <ReportHotspotDialog open={reportOpen} onOpenChange={setReportOpen} onReported={refetch} />
    </main>
  );
}