import { MapPin, Navigation } from "lucide-react";
import { cn } from "@/lib/utils";

export default function GeoBadge({ point, status, onRetry }) {
  const ready = status === "ready";
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-border/70 bg-card px-3.5 py-3">
      <span
        className={cn(
          "flex h-9 w-9 items-center justify-center rounded-full",
          ready ? "bg-turquoise/10 text-turquoise" : "bg-sand text-clay",
        )}
      >
        <MapPin className="h-4 w-4" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[12px] font-semibold text-ink">
          {status === "locating" ? "Finding your location…" : ready ? "GPS captured" : "Approximate location"}
        </p>
        <p className="truncate text-[11px] text-muted-foreground">
          {point ? `${point.lat.toFixed(4)}, ${point.lng.toFixed(4)}` : "Allow location for an exact pin"}
          {point?.approximate ? " · Al Mirfa seafront" : ""}
        </p>
      </div>
      <button
        type="button"
        onClick={onRetry}
        className="flex items-center gap-1 rounded-full border border-border px-2.5 py-1.5 text-[10.5px] font-medium text-muted-foreground transition-colors hover:text-ink"
      >
        <Navigation className="h-3 w-3" />
        Retry
      </button>
    </div>
  );
}