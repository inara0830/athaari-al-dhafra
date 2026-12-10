import { Link, useRouterState } from "@tanstack/react-router";
import { Home, Camera, MapPin, Gift } from "lucide-react";
import { cn } from "@/lib/utils";

const TABS = [
  { to: "/", label: "Home", icon: Home },
  { to: "/checkout", label: "Check-out", icon: Camera },
  { to: "/map", label: "Map", icon: MapPin },
  { to: "/rewards", label: "Rewards", icon: Gift },
];

export default function BottomNav() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border/70 bg-card/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl">
      <div className="mx-auto flex max-w-md items-stretch justify-between px-3 py-2">
        {TABS.map(({ to, label, icon: Icon }) => {
          const active = to === "/" ? pathname === "/" : pathname.startsWith(to);
          return (
            <Link
              key={to}
              to={to}
              className={cn(
                "group flex flex-1 flex-col items-center gap-1 rounded-2xl py-2 text-[11px] font-medium tracking-wide transition-colors",
                active ? "text-turquoise" : "text-muted-foreground hover:text-ink",
              )}
            >
              <span
                className={cn(
                  "flex h-9 w-12 items-center justify-center rounded-full transition-all duration-300",
                  active ? "bg-turquoise/10" : "bg-transparent",
                )}
              >
                <Icon className={cn("h-[19px] w-[19px] transition-transform", active && "scale-110")} strokeWidth={active ? 2.4 : 1.8} />
              </span>
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}