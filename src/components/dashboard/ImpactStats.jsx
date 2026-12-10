const formatNumber = (value) => new Intl.NumberFormat("en-US").format(value ?? 0);

export default function ImpactStats({ cleanups, hotspots, kilograms, loading, sample }) {
  const stats = [
    { label: "Cleanups verified", value: formatNumber(cleanups) },
    { label: "Hotspots cleared", value: formatNumber(hotspots) },
    { label: "Kg litter removed", value: formatNumber(kilograms) },
  ];

  return (
    <section className="relative overflow-hidden rounded-[28px] bg-turquoise-deep px-6 pb-6 pt-7 text-sand shadow-[0_24px_60px_-32px_rgba(11,58,55,0.9)]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-[radial-gradient(circle_at_center,rgba(232,197,138,0.35),transparent_68%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-10 h-52 w-52 rounded-full bg-[radial-gradient(circle_at_center,rgba(94,214,199,0.22),transparent_70%)]"
      />

      <div className="relative">
        <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.18em] text-sand/70">
          <span className="h-1.5 w-1.5 rounded-full bg-sand/80" />
          Al Mirfa · Al Dhafra
          {sample && (
            <span className="ml-auto rounded-full border border-sand/25 px-2 py-0.5 text-[9px] tracking-[0.12em] text-sand/60">
              SAMPLE
            </span>
          )}
        </div>

        <h1 className="mt-3 font-display text-[27px] font-medium leading-[1.12] tracking-[-0.01em]">
          Every trace removed
          <br />
          keeps our shore alive.
        </h1>

        <div className="mt-6 grid grid-cols-3 gap-2 border-t border-sand/15 pt-5">
          {stats.map((stat) => (
            <div key={stat.label}>
              <div className="font-display text-[25px] font-semibold leading-none tabular-nums">
                {loading ? "—" : stat.value}
              </div>
              <div className="mt-1.5 text-[10px] uppercase leading-tight tracking-[0.1em] text-sand/65">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}