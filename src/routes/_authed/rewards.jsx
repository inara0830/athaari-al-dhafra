import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Ticket } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { getRank } from "@/lib/ranks";
import RewardCard from "@/components/rewards/RewardCard";
import CouponCard from "@/components/rewards/CouponCard";
import RedeemDialog from "@/components/rewards/RedeemDialog";

export const Route = createFileRoute("/_authed/rewards")({
  head: () => ({ meta: [{ title: "Athari · Rewards wallet" }] }),
  component: RewardsPage,
});

function RewardsPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [selected, setSelected] = useState(null);
  const points = user?.green_points ?? 0;
  const rank = getRank(points);

  const { data: rewards = [], isLoading } = useQuery({
    queryKey: ["rewards"],
    queryFn: () =>
      base44.entities.Reward.filter({ is_active: true }, { sort: "cost_points", limit: 50 }).then((page) => page.items),
  });

  const { data: coupons = [] } = useQuery({
    queryKey: ["coupons", user?.email],
    enabled: !!user?.email,
    queryFn: () =>
      base44.entities.Coupon.filter({ user_email: user.email }, { sort: "-created_date", limit: 20 }).then(
        (page) => page.items,
      ),
  });

  return (
    <main className="space-y-5">
      <header className="px-1">
        <p className="text-[10.5px] font-medium uppercase tracking-[0.16em] text-muted-foreground">Local partners</p>
        <h1 className="mt-0.5 font-display text-[23px] font-semibold leading-tight text-ink">Rewards wallet</h1>
      </header>

      <section className="relative overflow-hidden rounded-[26px] bg-turquoise-deep px-5 py-5 text-sand">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-14 h-40 w-40 rounded-full bg-[radial-gradient(circle_at_center,rgba(232,197,138,0.3),transparent_70%)]"
        />
        <div className="relative flex items-end justify-between">
          <div>
            <p className="text-[10.5px] uppercase tracking-[0.16em] text-sand/65">Green Points</p>
            <p className="mt-1 font-display text-[34px] font-semibold leading-none">{points}</p>
            <p className="mt-1.5 text-[11.5px] text-sand/70">{rank.name}</p>
          </div>
          <span className="rounded-full bg-sand/15 px-3 py-1.5 text-[10.5px] font-medium">
            {rank.next ? `${rank.pointsToNext} to ${rank.next}` : "Top rank"}
          </span>
        </div>
      </section>

      <section className="space-y-2.5">
        <div className="flex items-baseline justify-between px-1">
          <h2 className="font-display text-[16px] font-semibold text-ink">Al Dhafra rewards</h2>
          <span className="text-[11px] text-muted-foreground">{rewards.length} offers</span>
        </div>

        {isLoading ? (
          <div className="space-y-2">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-[76px] animate-pulse rounded-[22px] bg-sand-deep/30" />
            ))}
          </div>
        ) : (
          rewards.map((reward) => (
            <RewardCard key={reward.id} reward={reward} points={points} onRedeem={setSelected} />
          ))
        )}
      </section>

      <section className="space-y-2.5">
        <div className="flex items-baseline justify-between px-1">
          <h2 className="font-display text-[16px] font-semibold text-ink">Your coupons</h2>
          <span className="text-[11px] text-muted-foreground">{coupons.length} issued</span>
        </div>
        {coupons.length === 0 ? (
          <div className="card-soft px-5 py-7 text-center">
            <Ticket className="mx-auto h-5 w-5 text-muted-foreground" />
            <p className="mt-2 text-[12.5px] font-medium text-ink">No coupons yet</p>
            <p className="mt-0.5 text-[11.5px] text-muted-foreground">Redeem a reward to get your first code.</p>
          </div>
        ) : (
          coupons.map((coupon) => <CouponCard key={coupon.id} coupon={coupon} />)
        )}
      </section>

      <RedeemDialog
        reward={selected}
        open={!!selected}
        onOpenChange={(open) => !open && setSelected(null)}
        onRedeemed={() => queryClient.invalidateQueries({ queryKey: ["coupons", user?.email] })}
      />
    </main>
  );
}