import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getCommunityImpact } from "@/lib/server-fns";
import { useAuth } from "@/lib/AuthContext";
import AppLogo from "@/components/AppLogo";
import ImpactStats from "@/components/dashboard/ImpactStats";
import PointsCard from "@/components/dashboard/PointsCard";
import QuickActions from "@/components/dashboard/QuickActions";

export const Route = createFileRoute("/_authed/")({
  head: () => ({ meta: [{ title: "Athari · Impact Dashboard" }] }),
  component: DashboardPage,
});

function DashboardPage() {
  const { user, isLoadingAuth } = useAuth();
  const fetchImpact = useServerFn(getCommunityImpact);
  const { data: impact, isLoading } = useQuery({
    queryKey: ["community-impact"],
    queryFn: () => fetchImpact(),
    staleTime: 30_000,
  });

  const firstName = user?.full_name?.trim().split(" ")[0] || "neighbour";
  const initials = (user?.full_name || user?.email || "A")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <main className="space-y-4">
      <header className="flex items-center justify-between">
        <AppLogo />
        <div className="flex items-center gap-2">
          <span className="hidden text-[11px] font-medium text-muted-foreground sm:block">Salaam, {firstName}</span>
          <span className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card text-[12px] font-semibold text-turquoise">
            {initials}
          </span>
        </div>
      </header>

      <ImpactStats
        cleanups={impact?.cleanups ?? 0}
        hotspots={impact?.hotspotsCleared ?? 0}
        kilograms={impact?.kilograms ?? 0}
        loading={isLoading}
      />

      <PointsCard points={user?.green_points ?? 0} loading={isLoadingAuth} />

      <section className="space-y-3">
        <div className="flex items-baseline justify-between px-1">
          <h2 className="font-display text-[17px] font-semibold tracking-tight text-ink">Make an impact today</h2>
          <span className="text-[11px] text-muted-foreground">2 actions</span>
        </div>
        <QuickActions />
      </section>

      <p className="px-2 pt-1 text-center text-[11px] leading-relaxed text-muted-foreground">
        A student-led initiative for the neighbours of Al Dhafra
        <br />
        Mirfa · Shuweihat · Liwa
      </p>
    </main>
  );
}