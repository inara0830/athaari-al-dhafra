import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Image } from "@/components/ui/image";
import { Loader2, ShieldCheck, Sparkles, TriangleAlert } from "lucide-react";
import { clearHotspot } from "@/lib/server-fns";
import { useAuth } from "@/lib/AuthContext";
import { CATEGORY_COLORS } from "@/lib/atlas";
import PhotoUpload from "@/components/PhotoUpload";
import { formatDate } from "@/lib/format";

export default function HotspotSheetContent({ hotspot, onCleared }) {
  const { refresh } = useAuth();
  const clear = useServerFn(clearHotspot);
  const [photo, setPhoto] = useState(null);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);

  const isCleared = hotspot.status === "cleared";

  const submit = async () => {
    if (!photo || busy) return;
    setBusy(true);
    setResult(null);
    try {
      const res = await clear({ data: { hotspot_id: hotspot.id, photo_url: photo } });
      setResult(res);
      if (res.verified) {
        await refresh();
        toast.success(`Cleared · +${res.points} Green Points`);
        onCleared?.();
      } else {
        setPhoto(null);
      }
    } catch (e) {
      setResult({ verified: false, notes: e?.message || "Verification failed. Please try again." });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="relative overflow-hidden rounded-2xl">
        <Image src={isCleared && hotspot.cleared_photo_url ? hotspot.cleared_photo_url : hotspot.photo_url} alt={hotspot.title} fittingType="fill" className="h-40 w-full" />
        <span
          className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide ${
            isCleared ? "bg-[#2F8F6B] text-white" : "bg-[#C0492F] text-white"
          }`}
        >
          {isCleared ? "Cleared" : "Needs cleanup"}
        </span>
      </div>

      <div>
        <h3 className="font-display text-[19px] font-semibold leading-tight text-ink">{hotspot.title}</h3>
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <span className={`rounded-full border px-2 py-0.5 text-[10.5px] font-medium ${CATEGORY_COLORS[hotspot.category] || "border-border bg-muted text-ink/70"}`}>
            {hotspot.category}
          </span>
          <span className="rounded-full border border-border bg-card px-2 py-0.5 text-[10.5px] text-muted-foreground">
            {hotspot.latitude?.toFixed(4)}, {hotspot.longitude?.toFixed(4)}
          </span>
        </div>
        {hotspot.notes && <p className="mt-2 text-[12px] leading-relaxed text-muted-foreground">{hotspot.notes}</p>}
      </div>

      {isCleared ? (
        <div className="rounded-2xl bg-[#2F8F6B]/8 p-3.5">
          <div className="flex items-center gap-2 text-[#2F8F6B]">
            <ShieldCheck className="h-4 w-4" />
            <p className="text-[12.5px] font-semibold">Cleared by {hotspot.cleared_by_name || "a volunteer"}</p>
          </div>
          <p className="mt-1 text-[11px] text-ink/60">
            {hotspot.cleared_date ? formatDate(hotspot.cleared_date) : ""}
            {hotspot.cleared_ai_notes ? ` · ${hotspot.cleared_ai_notes}` : ""}
          </p>
        </div>
      ) : result?.verified ? (
        <div className="rounded-2xl bg-[#2F8F6B]/8 p-4 text-center">
          <ShieldCheck className="mx-auto h-6 w-6 text-[#2F8F6B]" />
          <p className="mt-1.5 text-[13px] font-semibold text-ink">Verified clean · +{result.points} pts</p>
          <p className="mt-1 text-[11px] text-ink/60">{result.notes}</p>
        </div>
      ) : (
        <div className="space-y-3">
          <PhotoUpload label="Cleared photo" hint="AI checked" value={photo} onChange={setPhoto} disabled={busy} />
          <p className="flex items-start gap-2 rounded-xl bg-turquoise/6 px-3 py-2 text-[11px] leading-relaxed text-turquoise">
            <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            Clean the area, photograph the cleared ground, and AI will confirm before the pin turns green.
          </p>
          {result && !result.verified && (
            <div className="rounded-xl border border-destructive/20 bg-destructive/5 p-3">
              <div className="flex items-center gap-1.5 text-destructive">
                <TriangleAlert className="h-3.5 w-3.5" />
                <p className="text-[11.5px] font-semibold">Still some litter visible</p>
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-ink/70">{result.notes}</p>
            </div>
          )}
          <button
            type="button"
            onClick={submit}
            disabled={!photo || busy}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-turquoise text-[13px] font-semibold text-sand disabled:bg-muted disabled:text-muted-foreground"
          >
            {busy ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Verifying…
              </>
            ) : (
              "Claim & clear · +100 pts"
            )}
          </button>
        </div>
      )}

      <p className="text-[10.5px] text-muted-foreground">Reported by {hotspot.reported_by_name || "an Athari member"}</p>
    </div>
  );
}