import { Gift, Lock } from "lucide-react";
import { REWARD_ICONS } from "@/lib/rewardIcons";

export default function RewardCard({ reward, points, onRedeem }) {
  const Icon = REWARD_ICONS[reward.icon] || Gift;
  const affordable = points >= reward.cost_points;

  return (
    <div className="flex items-center gap-3 rounded-[22px] border border-border/70 bg-card p-3.5">
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sand text-clay">
        <Icon className="h-5 w-5" strokeWidth={1.8} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13.5px] font-semibold leading-snug text-ink">{reward.name}</p>
        <p className="mt-0.5 truncate text-[11px] text-muted-foreground">{reward.partner}</p>
        <p className="mt-1 text-[11px] font-semibold text-turquoise">{reward.cost_points} pts</p>
      </div>
      <button
        type="button"
        onClick={() => onRedeem(reward)}
        className={`flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[11.5px] font-semibold transition-colors ${
          affordable
            ? "bg-turquoise text-sand active:scale-[0.98]"
            : "border border-border bg-card text-muted-foreground"
        }`}
      >
        {!affordable && <Lock className="h-3 w-3" />}
        Redeem
      </button>
    </div>
  );
}