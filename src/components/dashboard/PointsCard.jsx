import { Sparkles } from "lucide-react";
import { getRank } from "@/lib/ranks";

export default function PointsCard({ points = 0, loading }) {
  const rank = getRank(points);

  return (
    <section className="card-soft p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">Green Points</p>
          <div className="mt-1 flex items-end gap-2">
            <span className="font-display text-[38px] font-semibold leading-none tabular-nums text-ink">
              {loading ? "—" : points}
            </span>
            <span className="pb-1.5 text-xs font-medium text-muted-foreground">pts</span>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-sand px-3 py-1.5 text-[11px] font-semibold text-turquoise">
          <Sparkles className="h-3.5 w-3.5" />
          {rank.name}
        </span>
      </div>

      <div className="mt-5">
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-sand-deep/60">
          <div
            className="h-full rounded-full bg-gradient-to-r from-turquoise to-[#3FA79B] transition-all duration-700"
            style={{ width: `${rank.progress}%` }}
          />
        </div>
        <p className="mt-2.5 text-[11.5px] text-muted-foreground">
          {rank.next ? (
            <>
              <span className="font-semibold text-ink">{rank.pointsToNext} pts</span> to {rank.next}
            </>
          ) : (
            <>You hold the highest rank in Al Dhafra</>
          )}
        </p>
      </div>
    </section>
  );
}