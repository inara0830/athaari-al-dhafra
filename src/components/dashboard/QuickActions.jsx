import { Link } from "@tanstack/react-router";
import { Camera, MapPin, ArrowUpRight } from "lucide-react";

export default function QuickActions() {
  return (
    <div className="grid gap-3">
      <Link
        to="/checkout"
        className="group relative overflow-hidden rounded-[26px] border border-clay/20 bg-[linear-gradient(135deg,#F7EBD8_0%,#F1DFC4_100%)] p-5 transition-transform duration-300 active:scale-[0.985]"
      >
        <div className="flex items-center gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-clay/12 text-clay">
            <Camera className="h-5 w-5" strokeWidth={1.9} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h3 className="text-[15px] font-semibold text-ink">Verify Clean Campsite</h3>
              <span className="rounded-full bg-clay px-2 py-0.5 text-[10px] font-semibold text-white">+50 pts</span>
            </div>
            <p className="mt-0.5 text-[12px] text-ink/60">Leave No Trace check-out with AI photo check</p>
          </div>
          <ArrowUpRight className="h-4 w-4 text-ink/35 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </div>
      </Link>

      <Link
        to="/map"
        className="group relative overflow-hidden rounded-[26px] border border-border/70 bg-card p-5 shadow-[0_1px_2px_rgba(18,44,44,0.04)] transition-transform duration-300 active:scale-[0.985]"
      >
        <div className="flex items-center gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-turquoise/10 text-turquoise">
            <MapPin className="h-5 w-5" strokeWidth={1.9} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h3 className="text-[15px] font-semibold text-ink">Report Trash Hotspot</h3>
              <span className="rounded-full bg-turquoise px-2 py-0.5 text-[10px] font-semibold text-sand">+20 pts</span>
            </div>
            <p className="mt-0.5 text-[12px] text-muted-foreground">Drop a pin where litter is collecting</p>
          </div>
          <ArrowUpRight className="h-4 w-4 text-ink/25 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </div>
      </Link>
    </div>
  );
}