import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import confetti from "canvas-confetti";
import { toast } from "sonner";
import { ArrowLeft, Check, Loader2, ShieldCheck, Sparkles, TriangleAlert } from "lucide-react";
import { verifyCampsiteCheckout } from "@/lib/server-fns";
import { useAuth } from "@/lib/AuthContext";
import { useGeoPoint } from "@/hooks/useGeoPoint";
import { SPOTS } from "@/lib/atlas";
import PhotoUpload from "@/components/PhotoUpload";
import GeoBadge from "@/components/GeoBadge";
import { getRank } from "@/lib/ranks";

export const Route = createFileRoute("/_authed/checkout")({
  head: () => ({ meta: [{ title: "Athari · Leave No Trace check-out" }] }),
  component: CheckoutPage,
});

function CheckoutPage() {
  const { refresh } = useAuth();
  const geo = useGeoPoint();
  const verify = useServerFn(verifyCampsiteCheckout);

  const [spot, setSpot] = useState(SPOTS[0]);
  const [before, setBefore] = useState(null);
  const [after, setAfter] = useState(null);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const ready = spot.trim().length > 1 && before && after && geo.point;

  const submit = async () => {
    if (!ready || busy) return;
    setBusy(true);
    setError("");
    setResult(null);
    try {
      const res = await verify({
        data: {
          spot_name: spot.trim(),
          before_photo_url: before,
          after_photo_url: after,
          latitude: geo.point.lat,
          longitude: geo.point.lng,
        },
      });
      setResult(res);
      if (res.verified) {
        await refresh();
        confetti({ particleCount: 70, spread: 65, origin: { y: 0.35 }, colors: ["#0E4B47", "#3FA79B", "#E0C58A", "#C0673F"] });
      } else {
        setAfter(null);
      }
    } catch (e) {
      setError(e?.message || "Verification failed. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  if (result?.verified) {
    const rank = getRank(result.totalPoints ?? 0);
    return (
      <main className="space-y-5 pt-2">
        <div className="card-soft overflow-hidden">
          <div className="relative bg-turquoise-deep px-6 pb-7 pt-8 text-center text-sand">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-10 -top-16 h-44 w-44 rounded-full bg-[radial-gradient(circle_at_center,rgba(232,197,138,0.32),transparent_70%)]"
            />
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-sand/15">
              <ShieldCheck className="h-8 w-8" strokeWidth={1.8} />
            </span>
            <p className="mt-4 text-[11px] font-medium uppercase tracking-[0.18em] text-sand/70">AI verified</p>
            <h1 className="mt-1.5 font-display text-[26px] font-semibold leading-tight">Verified Clean</h1>
            <p className="mx-auto mt-2 max-w-[15rem] text-[12.5px] leading-relaxed text-sand/75">{result.notes}</p>
          </div>
          <div className="grid grid-cols-2 divide-x divide-border">
            <div className="px-4 py-4 text-center">
              <p className="font-display text-[26px] font-semibold text-ink">+{result.points}</p>
              <p className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">Green Points</p>
            </div>
            <div className="px-4 py-4 text-center">
              <p className="font-display text-[26px] font-semibold text-ink">{result.totalPoints}</p>
              <p className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">{rank.name}</p>
            </div>
          </div>
        </div>

        <p className="px-3 text-center text-[12px] leading-relaxed text-muted-foreground">
          {spot} is recorded as clean. Thank you for leaving no trace.
        </p>

        <div className="space-y-2.5">
          <Link
            to="/"
            className="flex h-12 w-full items-center justify-center rounded-2xl bg-turquoise text-[13.5px] font-semibold text-sand transition-transform active:scale-[0.99]"
          >
            Back to dashboard
          </Link>
          <button
            type="button"
            onClick={() => {
              setResult(null);
              setBefore(null);
              setAfter(null);
            }}
            className="flex h-12 w-full items-center justify-center rounded-2xl border border-border bg-card text-[13.5px] font-medium text-ink"
          >
            Check out another spot
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="space-y-4 pb-2">
      <header className="flex items-center gap-3">
        <Link to="/" className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-ink">
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <p className="text-[10.5px] font-medium uppercase tracking-[0.16em] text-muted-foreground">Leave No Trace</p>
          <h1 className="font-display text-[21px] font-semibold leading-tight text-ink">Campsite check-out</h1>
        </div>
      </header>

      <section className="card-soft space-y-4 p-5">
        <div>
          <label className="text-[12px] font-semibold text-ink" htmlFor="spot">
            Where did you camp or visit?
          </label>
          <input
            id="spot"
            value={spot}
            onChange={(e) => setSpot(e.target.value)}
            placeholder="Al Mirfa Beach North"
            className="mt-2 h-11 w-full rounded-xl border border-border bg-sand/40 px-3.5 text-[13.5px] text-ink outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-turquoise/60 focus:bg-card"
          />
          <div className="mt-2 flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {SPOTS.map((name) => (
              <button
                key={name}
                type="button"
                onClick={() => setSpot(name)}
                className={`shrink-0 rounded-full border px-2.5 py-1 text-[10.5px] font-medium transition-colors ${
                  spot === name
                    ? "border-turquoise/30 bg-turquoise/10 text-turquoise"
                    : "border-border bg-card text-muted-foreground"
                }`}
              >
                {name}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <PhotoUpload label="Before photo" hint="On arrival" value={before} onChange={setBefore} disabled={busy} />
          <PhotoUpload label="After photo" hint="AI checked" value={after} onChange={setAfter} disabled={busy} />
        </div>

        <div className="flex items-start gap-2 rounded-xl bg-turquoise/6 px-3 py-2.5">
          <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-turquoise" />
          <p className="text-[11px] leading-relaxed text-turquoise">
            AI reviews your After photo for bottles, bags and leftover charcoal before the points are awarded.
          </p>
        </div>

        <GeoBadge point={geo.point} status={geo.status} onRetry={geo.locate} />

        {result && !result.verified && (
          <div className="rounded-2xl border border-destructive/20 bg-destructive/5 p-3.5">
            <div className="flex items-center gap-2 text-destructive">
              <TriangleAlert className="h-4 w-4" />
              <p className="text-[12.5px] font-semibold">Litter is still visible</p>
            </div>
            <p className="mt-1 text-[11.5px] leading-relaxed text-ink/70">{result.notes}</p>
            {result.items?.length > 0 && (
              <ul className="mt-2 flex flex-wrap gap-1.5">
                {result.items.map((item) => (
                  <li key={item} className="rounded-full bg-card px-2 py-0.5 text-[10.5px] text-ink/70">
                    {item}
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-2 text-[11px] font-medium text-ink/60">Clear the remaining items and upload a new After photo.</p>
          </div>
        )}

        {error && <p className="text-[11.5px] text-destructive">{error}</p>}

        <button
          type="button"
          onClick={submit}
          disabled={!ready || busy}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-turquoise text-[13.5px] font-semibold text-sand transition-all disabled:bg-muted disabled:text-muted-foreground active:scale-[0.99]"
        >
          {busy ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Checking your photo…
            </>
          ) : (
            <>
              <Check className="h-4 w-4" /> Verify clean campsite · +50 pts
            </>
          )}
        </button>
      </section>

      <p className="px-3 text-center text-[10.5px] leading-relaxed text-muted-foreground">
        Photos are shared with the community map.
      </p>
    </main>
  );
}