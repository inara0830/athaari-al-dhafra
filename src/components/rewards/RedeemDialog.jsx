import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Gift, Loader2, Check, Copy } from "lucide-react";
import { REWARD_ICONS } from "@/lib/rewardIcons";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { redeemReward } from "@/lib/server-fns";
import { useAuth } from "@/lib/AuthContext";
import { formatDate } from "@/lib/format";

export default function RedeemDialog({ reward, open, onOpenChange, onRedeemed }) {
  const { user, refresh } = useAuth();
  const redeem = useServerFn(redeemReward);
  const [busy, setBusy] = useState(false);
  const [coupon, setCoupon] = useState(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const points = user?.green_points ?? 0;
  const affordable = reward ? points >= reward.cost_points : false;

  const close = (next) => {
    if (busy) return;
    onOpenChange(next);
    if (!next) {
      setTimeout(() => {
        setCoupon(null);
        setError("");
        setCopied(false);
      }, 200);
    }
  };

  const submit = async () => {
    if (!reward || busy) return;
    setBusy(true);
    setError("");
    try {
      const res = await redeem({ data: { reward_id: reward.id } });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setCoupon(res.coupon);
      await refresh();
      onRedeemed?.();
      toast.success("Coupon created");
    } catch (e) {
      setError(e?.message || "Could not redeem this reward. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const copy = async () => {
    if (!coupon?.code) return;
    await navigator.clipboard.writeText(coupon.code);
    setCopied(true);
    toast.success("Code copied");
  };

  const Icon = REWARD_ICONS[reward?.icon] || Gift;

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="rounded-[28px] border-none p-5 sm:max-w-sm">
        {!reward ? null : coupon ? (
          <div className="text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#2F8F6B]/12 text-[#2F8F6B]">
              <Check className="h-6 w-6" />
            </span>
            <h3 className="mt-3 font-display text-[20px] font-semibold text-ink">Coupon ready</h3>
            <p className="mt-1 text-[12px] text-muted-foreground">{coupon.reward_name} · {coupon.partner}</p>

            <button
              type="button"
              onClick={copy}
              className="mt-4 flex w-full items-center justify-between gap-3 rounded-2xl border border-dashed border-turquoise/40 bg-turquoise/5 px-4 py-3.5"
            >
              <span className="font-mono text-[15px] font-semibold tracking-[0.12em] text-turquoise">{coupon.code}</span>
              {copied ? <Check className="h-4 w-4 text-[#2F8F6B]" /> : <Copy className="h-4 w-4 text-turquoise/70" />}
            </button>
            <p className="mt-2 text-[10.5px] text-muted-foreground">
              Issued {formatDate(coupon.redeemed_date)} · valid until {formatDate(coupon.expires_date)}
            </p>
            <p className="mt-1 text-[10.5px] text-muted-foreground">Show this code at {coupon.partner}</p>

            <button
              type="button"
              onClick={() => close(false)}
              className="mt-4 h-11 w-full rounded-2xl bg-turquoise text-[13px] font-semibold text-sand"
            >
              Done
            </button>
          </div>
        ) : (
          <>
            <DialogHeader className="text-left">
              <DialogTitle className="font-display text-[19px] font-semibold text-ink">Redeem reward</DialogTitle>
              <DialogDescription className="text-[12px] text-muted-foreground">
                Points are deducted immediately and a unique coupon is issued.
              </DialogDescription>
            </DialogHeader>

            <div className="mt-3 flex items-center gap-3 rounded-2xl bg-sand/70 p-3.5">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-card text-clay">
                <Icon className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-[13px] font-semibold text-ink">{reward?.name}</p>
                <p className="text-[11px] text-muted-foreground">{reward?.partner}</p>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between rounded-xl border border-border px-3.5 py-2.5 text-[12px]">
              <span className="text-muted-foreground">Your balance</span>
              <span className="font-semibold text-ink">{points} pts</span>
            </div>
            <div className="mt-1.5 flex items-center justify-between rounded-xl border border-border px-3.5 py-2.5 text-[12px]">
              <span className="text-muted-foreground">Cost</span>
              <span className="font-semibold text-ink">−{reward?.cost_points} pts</span>
            </div>

            {!affordable && (
              <p className="mt-2 text-[11px] text-clay">
                You need {reward.cost_points - points} more points. Clear a hotspot for +100.
              </p>
            )}
            {error && <p className="mt-2 text-[11.5px] text-destructive">{error}</p>}

            <button
              type="button"
              onClick={submit}
              disabled={!affordable || busy}
              className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-turquoise text-[13px] font-semibold text-sand disabled:bg-muted disabled:text-muted-foreground"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {busy ? "Issuing coupon…" : "Confirm redemption"}
            </button>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}