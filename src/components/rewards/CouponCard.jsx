import { Ticket } from "lucide-react";
import { formatDate } from "@/lib/format";

export default function CouponCard({ coupon }) {
  return (
    <div className="relative overflow-hidden rounded-[20px] border border-border/70 bg-card p-3.5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-[12.5px] font-semibold text-ink">{coupon.reward_name}</p>
          <p className="mt-0.5 text-[10.5px] text-muted-foreground">{coupon.partner}</p>
        </div>
        <span
          className={`shrink-0 rounded-full px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-wide ${
            coupon.status === "used" ? "bg-muted text-muted-foreground" : "bg-[#2F8F6B]/12 text-[#2F8F6B]"
          }`}
        >
          {coupon.status === "used" ? "Used" : "Active"}
        </span>
      </div>
      <div className="mt-2.5 flex items-center gap-2 border-t border-dashed border-border pt-2.5">
        <Ticket className="h-3.5 w-3.5 text-turquoise/70" />
        <span className="font-mono text-[12px] font-semibold tracking-[0.1em] text-turquoise">{coupon.code}</span>
        <span className="ml-auto text-[9.5px] text-muted-foreground">{formatDate(coupon.redeemed_date)}</span>
      </div>
    </div>
  );
}