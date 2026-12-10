import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Loader2, MapPin, Sparkles } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { reportHotspot } from "@/lib/server-fns";
import { useAuth } from "@/lib/AuthContext";
import { WASTE_CATEGORIES } from "@/lib/atlas";
import { useGeoPoint } from "@/hooks/useGeoPoint";
import PhotoUpload from "@/components/PhotoUpload";
import GeoBadge from "@/components/GeoBadge";

export default function ReportHotspotDialog({ open, onOpenChange, onReported }) {
  const { refresh } = useAuth();
  const geo = useGeoPoint();
  const report = useServerFn(reportHotspot);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(WASTE_CATEGORIES[0]);
  const [photo, setPhoto] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const reset = () => {
    setTitle("");
    setCategory(WASTE_CATEGORIES[0]);
    setPhoto(null);
    setError("");
  };

  const submit = async () => {
    if (!photo || title.trim().length < 2 || busy) return;
    setBusy(true);
    setError("");
    try {
      await report({
        data: {
          title: title.trim(),
          category,
          photo_url: photo,
          latitude: geo.point.lat,
          longitude: geo.point.lng,
        },
      });
      await refresh();
      toast.success("Hotspot reported · +20 Green Points");
      onReported?.();
      reset();
      onOpenChange(false);
    } catch (e) {
      setError(e?.message || "Could not save the hotspot. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !busy && onOpenChange(next)}>
      <DialogContent className="max-h-[92vh] overflow-y-auto rounded-t-[28px] border-none p-5 sm:max-w-md sm:rounded-[28px]">
        <DialogHeader className="text-left">
          <DialogTitle className="font-display text-[20px] font-semibold text-ink">Report a hotspot</DialogTitle>
          <DialogDescription className="text-[12px] text-muted-foreground">
            Mark where litter is collecting so volunteers can claim it.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 pt-1">
          <PhotoUpload label="Photo of the litter" hint="Required" value={photo} onChange={setPhoto} disabled={busy} />

          <div>
            <label className="text-[12px] font-semibold text-ink" htmlFor="hotspot-title">
              What did you find?
            </label>
            <input
              id="hotspot-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Bottles along the north shoreline"
              className="mt-2 h-11 w-full rounded-xl border border-border bg-sand/40 px-3.5 text-[13.5px] outline-none placeholder:text-muted-foreground/70 focus:border-turquoise/60 focus:bg-card"
            />
          </div>

          <div>
            <p className="text-[12px] font-semibold text-ink">Waste category</p>
            <div className="mt-2 grid grid-cols-2 gap-1.5">
              {WASTE_CATEGORIES.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setCategory(option)}
                  className={`rounded-xl border px-2.5 py-2 text-[11px] font-medium leading-tight transition-colors ${
                    category === option
                      ? "border-turquoise/40 bg-turquoise/10 text-turquoise"
                      : "border-border bg-card text-muted-foreground"
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          <GeoBadge point={geo.point} status={geo.status} onRetry={geo.locate} />

          <p className="flex items-start gap-2 rounded-xl bg-sand/70 px-3 py-2 text-[11px] leading-relaxed text-ink/70">
            <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-clay" />
            Your pin appears in red on the community map and earns +20 Green Points.
          </p>

          {error && <p className="text-[11.5px] text-destructive">{error}</p>}

          <button
            type="button"
            onClick={submit}
            disabled={!photo || title.trim().length < 2 || busy || !geo.point}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-turquoise text-[13.5px] font-semibold text-sand disabled:bg-muted disabled:text-muted-foreground"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <MapPin className="h-4 w-4" />}
            {busy ? "Dropping pin…" : "Drop pin · +20 pts"}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}